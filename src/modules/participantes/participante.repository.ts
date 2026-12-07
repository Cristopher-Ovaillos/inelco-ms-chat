import { db } from '../../config/database.ts';
import { type AgregarParticipanteDto } from './participante.schema.ts';

export interface ParticipanteRow {
    id: number;
    chat_id: number;
    usuario_id: string;
    rol_chat_id: number;
    rol_chat_nombre: string;
}

const COLUMNAS_PARTICIPANTE = 'p.id, p.chat_id, p.usuario_id, p.rol_chat_id, r.nombre AS rol_chat_nombre';
const TABLAS_PARTICIPANTE = ' FROM participantes p JOIN roles_chat r ON r.id = p.rol_chat_id';

export const listarParticipantes = (chatId: number) => {
    return db.any<ParticipanteRow>(
        'SELECT ' + COLUMNAS_PARTICIPANTE + TABLAS_PARTICIPANTE + ' WHERE p.chat_id = $1 ORDER BY p.id',
        [chatId]
    );
};

export const existeRol = async (rolChatId: number) => {
    const fila = await db.oneOrNone<{ id: number }>('SELECT id FROM roles_chat WHERE id = $1', [rolChatId]);
    return fila !== null;
};

// inserta y vuelve a leer la fila para devolver tambien el nombre del rol
export const agregarParticipante = async (chatId: number, dto: AgregarParticipanteDto) => {
    const nuevo = await db.one<{ id: number }>(
        'INSERT INTO participantes (chat_id, usuario_id, rol_chat_id) VALUES ($1, $2, $3) RETURNING id',
        [chatId, dto.usuario_id, dto.rol_chat_id]
    );
    return db.one<ParticipanteRow>(
        'SELECT ' + COLUMNAS_PARTICIPANTE + TABLAS_PARTICIPANTE + ' WHERE p.id = $1',
        [nuevo.id]
    );
};

// devuelve true si la persona participaba y se la saco
export const quitarParticipante = async (chatId: number, usuarioId: string) => {
    const borrado = await db.oneOrNone<{ id: number }>(
        'DELETE FROM participantes WHERE chat_id = $1 AND usuario_id = $2 RETURNING id',
        [chatId, usuarioId]
    );
    return borrado !== null;
};
