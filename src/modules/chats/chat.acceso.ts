import { type Request, type Response, type NextFunction } from 'express';
import { AppError } from '../../core/errors/AppError.ts';
import { identidadDe, tiene, type Identidad } from '../../core/middlewares/identidad.ts';
import * as repository from './chat.repository.ts';

// una sala tiene varios dueños: sus participantes. quien ve todas las consultas tambien puede entrar
const comprobarParticipacion = async (identidad: Identidad, chatId: number) => {
    if (tiene(identidad, 'VER_TODAS_CONSULTAS')) {
        return;
    }
    const rol = await repository.buscarRolDeParticipante(chatId, identidad.usuarioId);
    if (!rol) {
        throw new AppError('Chat no encontrado', 404, true);
    }
};

// para las direcciones que traen el numero de sala
export const accesoAChat = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const identidad = identidadDe(req);
    await comprobarParticipacion(identidad, Number(req.params.chat_id));
    next();
};

// para /chats/consulta/:consulta_id, que trae el numero de consulta: primero se busca su sala
export const accesoAChatDeConsulta = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const identidad = identidadDe(req);
    const chat = await repository.buscarChatPorConsulta(Number(req.params.consulta_id));
    if (!chat) {
        throw new AppError('Chat no encontrado', 404, true);
    }
    await comprobarParticipacion(identidad, chat.id);
    next();
};

// el cliente escribe en su sala. un empleado ademas necesita el permiso de responder
export const puedeResponder = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const identidad = identidadDe(req);
    if (identidad.tipo === 'empleado' && !tiene(identidad, 'RESPONDER_CHAT')) {
        throw new AppError('No tenés permiso para responder en el chat', 403, true);
    }
    // VER_TODAS_CONSULTAS permite supervisar la sala sin participar. Para escribir
    // se exige participación real; el rol Supervisor conserva acceso de lectura.
    const rol = await repository.buscarRolDeParticipante(Number(req.params.chat_id), identidad.usuarioId);
    if (!rol) {
        throw new AppError('Chat no encontrado', 404, true);
    }
    if (rol === 'Supervisor') {
        throw new AppError('El supervisor no puede responder en el chat', 403, true);
    }
    next();
};
