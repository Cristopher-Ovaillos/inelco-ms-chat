import { type Request, type Response } from 'express';
import { sendSuccess } from '../../core/utils/responseHandler.ts';
import * as service from './catalogo.service.ts';

export const rolesChat = async (_req: Request, res: Response) => {
    sendSuccess(res, await service.listarRolesChat());
};

export const tiposRemitente = async (_req: Request, res: Response) => {
    sendSuccess(res, service.listarTiposRemitente());
};
