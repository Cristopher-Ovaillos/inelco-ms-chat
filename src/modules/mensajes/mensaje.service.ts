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

export const enviarMensaje = async (chatId: number, usuarioId: string | null, contenido: string) => {
    const chat = await chatRepository.buscarChatPorId(chatId);
    if (!chat) {
        throw new AppError('Chat no encontrado', 404, true);
    }
    const mensaje = await repository.crearMensaje(chatId, usuarioId, contenido);
    return toMensajeDto(mensaje, []);
};

// el invitado no sabe el numero de su sala, solo su codigo
const salaDelCodigo = async (codigo: string) => {
    const chat = await chatRepository.buscarChatPorCodigo(codigo);
    if (!chat) {
        throw new AppError('Conversación no encontrada', 404, true);
    }
    return chat;
};

export const listarMensajesDeInvitado = async (codigo: string) => {
    const chat = await salaDelCodigo(codigo);
    return listarMensajes(chat.id, { page: 0, limit: 100 });
};

// de un invitado el mensaje queda sin usuario_id
export const enviarMensajeDeInvitado = async (codigo: string, contenido: string) => {
    const chat = await salaDelCodigo(codigo);
    return enviarMensaje(chat.id, null, contenido);
};
