import { type Request, type Response } from 'express';
import { sendSuccess } from '../../core/utils/responseHandler.ts';
import * as service from './participante.service.ts';

export const listar = async (req: Request, res: Response) => {
    const chatId = req.params.chat_id as unknown as number;
    sendSuccess(res, await service.listarParticipantes(chatId));
};

export const agregar = async (req: Request, res: Response) => {
    const chatId = req.params.chat_id as unknown as number;
    const participante = await service.agregarParticipante(chatId, req.body);
    sendSuccess(res, participante, 201, 'Participante agregado');
};

// 204 = No Content: se hizo y no hay nada que devolver
export const quitar = async (req: Request, res: Response) => {
    const chatId = req.params.chat_id as unknown as number;
    await service.quitarParticipante(chatId, req.params.usuario_id as string);
    res.status(204).send();
};
