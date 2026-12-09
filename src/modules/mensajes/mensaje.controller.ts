import { type Request, type Response } from 'express';
import { sendPaginated, sendSuccess } from '../../core/utils/responseHandler.ts';
import { type ListarMensajesQuery } from './mensaje.schema.ts';
import * as service from './mensaje.service.ts';
import { identidadDe } from '../../core/middlewares/identidad.ts';

export const listar = async (req: Request, res: Response) => {
    const chatId = req.params.chat_id as unknown as number;
    const q = req.query as unknown as ListarMensajesQuery;
    const resultado = await service.listarMensajes(chatId, q);
    sendPaginated(res, resultado.data, resultado.page, resultado.limit, resultado.total);
};

export const enviar = async (req: Request, res: Response) => {
    const chatId = req.params.chat_id as unknown as number;
    const mensaje = await service.enviarMensaje(chatId, identidadDe(req).usuarioId, req.body.contenido);
    sendSuccess(res, mensaje, 201, 'Mensaje enviado');
};

export const listarDeInvitado = async (req: Request, res: Response) => {
    const resultado = await service.listarMensajesDeInvitado(req.params.codigo as string);
    sendPaginated(res, resultado.data, resultado.page, resultado.limit, resultado.total);
};

export const enviarDeInvitado = async (req: Request, res: Response) => {
    const mensaje = await service.enviarMensajeDeInvitado(req.params.codigo as string, req.body.contenido);
    sendSuccess(res, mensaje, 201, 'Mensaje enviado');
};
