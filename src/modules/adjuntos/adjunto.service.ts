import { AppError } from '../../core/errors/AppError.ts';
import * as chatRepository from '../chats/chat.repository.ts';
import * as repository from './adjunto.repository.ts';
import { toAdjuntoDto } from './adjunto.mapper.ts';

export const listarAdjuntos = async (chatId: number) => {
    const chat = await chatRepository.buscarChatPorId(chatId);
    if (!chat) {
        throw new AppError('Chat no encontrado', 404, true);
    }
    const filas = await repository.listarAdjuntosDeChat(chatId);
    return filas.map(toAdjuntoDto);
};
