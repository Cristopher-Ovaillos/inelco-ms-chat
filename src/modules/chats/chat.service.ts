import { AppError } from '../../core/errors/AppError.ts';
import { type CrearChatDto } from './chat.schema.ts';
import * as repository from './chat.repository.ts';
import { toChatDto } from './chat.mapper.ts';

export const crearChat = async (dto: CrearChatDto) => {
    try {
        const chat = await repository.crearChat(dto.consulta_id, dto.usuario_id);
        return toChatDto(chat);
    } catch (error) {
        // 23505 = violacion de UNIQUE en postgres: esa consulta ya tiene sala
        if ((error as { code?: string }).code === '23505') {
            throw new AppError('Esa consulta ya tiene sala', 409, true);
        }
        throw error;
    }
};

export const obtenerChat = async (chatId: number) => {
    const chat = await repository.buscarChatPorId(chatId);
    if (!chat) {
        throw new AppError('Chat no encontrado', 404, true);
    }
    return toChatDto(chat);
};

export const obtenerChatPorConsulta = async (consultaId: number) => {
    const chat = await repository.buscarChatPorConsulta(consultaId);
    if (!chat) {
        throw new AppError('Chat no encontrado', 404, true);
    }
    return toChatDto(chat);
};
