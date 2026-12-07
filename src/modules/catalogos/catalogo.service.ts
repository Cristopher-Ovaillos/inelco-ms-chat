import { TIPOS_REMITENTE } from '../mensajes/mensaje.enums.ts';
import * as repository from './catalogo.repository.ts';

export const listarRolesChat = () => {
    return repository.listarRolesChat();
};

export const listarTiposRemitente = () => {
    return [...TIPOS_REMITENTE];
};
