import { AppError } from '../../core/errors/AppError.ts';
import { type AgregarParticipanteDto } from './participante.schema.ts';
import * as chatRepository from '../chats/chat.repository.ts';
import * as repository from './participante.repository.ts';
import { toParticipanteDto } from './participante.mapper.ts';

const comprobarQueExisteElChat = async (chatId: number) => {
    const chat = await chatRepository.buscarChatPorId(chatId);
    if (!chat) {
        throw new AppError('Chat no encontrado', 404, true);
    }
};

export const listarParticipantes = async (chatId: number) => {
    await comprobarQueExisteElChat(chatId);
    const filas = await repository.listarParticipantes(chatId);
    return filas.map(toParticipanteDto);
};

export const agregarParticipante = async (chatId: number, dto: AgregarParticipanteDto) => {
    await comprobarQueExisteElChat(chatId);

    // el rol viene en el body y no en la URL, por eso si no existe es 400 y no 404
    if (!(await repository.existeRol(dto.rol_chat_id))) {
        throw new AppError('Error de validación', 400, true, {
            rol_chat_id: [`No existe el rol ${dto.rol_chat_id}`],
        });
    }

    try {
        const participante = await repository.agregarParticipante(chatId, dto);
        return toParticipanteDto(participante);
    } catch (error) {
        // la pareja (sala, usuario) es unica: una persona no puede estar dos veces en la misma sala
        if ((error as { code?: string }).code === '23505') {
            throw new AppError('Esa persona ya participa en la sala', 409, true);
        }
        throw error;
    }
};

export const quitarParticipante = async (chatId: number, usuarioId: string) => {
    await comprobarQueExisteElChat(chatId);
    const seQuito = await repository.quitarParticipante(chatId, usuarioId);
    if (!seQuito) {
        throw new AppError('Esa persona no participa en la sala', 404, true);
    }
};
