import { type Request, type Response } from 'express';
import { sendPaginated } from '../../core/utils/responseHandler.ts';
import { type ListarMensajesQuery } from './mensaje.schema.ts';
import * as service from './mensaje.service.ts';

export const listar = async (req: Request, res: Response) => {
    const chatId = req.params.chat_id as unknown as number;
    const q = req.query as unknown as ListarMensajesQuery;
    const resultado = await service.listarMensajes(chatId, q);
    sendPaginated(res, resultado.data, resultado.page, resultado.limit, resultado.total);
};
