import { AppError } from '../../core/errors/AppError.ts';
import { type ListarMensajesQuery } from './mensaje.schema.ts';
import * as chatRepository from '../chats/chat.repository.ts';
import * as adjuntoRepository from '../adjuntos/adjunto.repository.ts';
import { type AdjuntoRow } from '../adjuntos/adjunto.repository.ts';
import * as repository from './mensaje.repository.ts';
import { toMensajeDto } from './mensaje.mapper.ts';

export const listarMensajes = async (chatId: number, q: ListarMensajesQuery) => {
    const chat = await chatRepository.buscarChatPorId(chatId);
    if (!chat) {
        throw new AppError('Chat no encontrado', 404, true);
    }

    const offset = q.page * q.limit;
    const { filas, total } = await repository.listarMensajes(chatId, q.limit, offset);

    // los adjuntos de toda la pagina se buscan juntos y despues se reparten por mensaje
    const ids: number[] = [];
    for (const fila of filas) {
        ids.push(fila.id);
    }
    const adjuntos = await adjuntoRepository.listarAdjuntosDeMensajes(ids);

    const data = [];
    for (const fila of filas) {
        const delMensaje: AdjuntoRow[] = [];
        for (const adjunto of adjuntos) {
            if (adjunto.mensaje_id === fila.id) {
                delMensaje.push(adjunto);
            }
        }
        data.push(toMensajeDto(fila, delMensaje));
    }

    return { data: data, page: q.page, limit: q.limit, total: total };
};
