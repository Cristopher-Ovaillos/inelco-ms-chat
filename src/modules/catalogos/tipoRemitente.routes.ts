import { Router } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler.ts';
import { tiposRemitente } from './catalogo.controller.ts';
import { autenticado } from '../../core/middlewares/identidad.ts';

const router = Router();

router.get('/', autenticado, asyncHandler(async (req, res) => {
    // #swagger.tags = ['Catálogos']
    // #swagger.summary = 'Lista los tipos de remitente de un mensaje'
    // #swagger.responses[200] = { description: 'Lista de tipos de remitente' }
    return tiposRemitente(req, res);
}));

export default router;
