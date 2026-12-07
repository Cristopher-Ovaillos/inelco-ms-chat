import { type Request, type Response } from 'express';
import { sendSuccess } from '../../core/utils/responseHandler.ts';
import * as service from './adjunto.service.ts';

export const listar = async (req: Request, res: Response) => {
    const chatId = req.params.chat_id as unknown as number;
    sendSuccess(res, await service.listarAdjuntos(chatId));
};
