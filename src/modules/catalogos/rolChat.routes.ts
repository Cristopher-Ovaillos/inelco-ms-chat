import { Router } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler.ts';
import { rolesChat } from './catalogo.controller.ts';
import { autenticado } from '../../core/middlewares/identidad.ts';

const router = Router();

router.get('/', autenticado, asyncHandler(async (req, res) => {
    // #swagger.tags = ['Catálogos']
    // #swagger.summary = 'Lista los roles que una persona puede tener dentro de una sala'
    // #swagger.responses[200] = { description: 'Lista de roles de chat' }
    return rolesChat(req, res);
}));

export default router;
