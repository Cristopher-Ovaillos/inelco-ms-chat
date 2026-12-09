import { type Request, type Response } from 'express';
import { sendSuccess } from '../../core/utils/responseHandler.ts';
import * as service from './chat.service.ts';

export const crear = async (req: Request, res: Response) => {
    const chat = await service.crearChat(req.body);
    sendSuccess(res, chat, 201, 'Sala creada');
};

export const obtener = async (req: Request, res: Response) => {
    const chatId = req.params.chat_id as unknown as number;
    sendSuccess(res, await service.obtenerChat(chatId));
};

export const obtenerPorConsulta = async (req: Request, res: Response) => {
    const consultaId = req.params.consulta_id as unknown as number;
    sendSuccess(res, await service.obtenerChatPorConsulta(consultaId));
};

export const sumarTecnico = async (req: Request, res: Response) => {
    const chat = await service.sumarTecnico(req.body);
    sendSuccess(res, chat);
};
