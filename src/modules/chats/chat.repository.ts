import { db } from '../../config/database.ts';

export interface ChatRow {
    id: number;
    consulta_id: number;
    fecha_inicio: Date;
    fecha_fin: Date | null;
}

const COLUMNAS_CHAT = 'id, consulta_id, fecha_inicio, fecha_fin';

// la sala y su primer participante se guardan juntos: si falla uno no queda nada a medias.
// el cliente entra con el rol 'Cliente'. un invitado no tiene usuario, asi que no se agrega
export const crearChat = (consultaId: number, usuarioId: string | null) => {
    return db.tx(async (t) => {
        const chat = await t.one<ChatRow>(
            'INSERT INTO chats (consulta_id) VALUES ($1) RETURNING ' + COLUMNAS_CHAT,
            [consultaId]
        );
        if (usuarioId !== null) {
            await t.none(
                `INSERT INTO participantes (chat_id, usuario_id, rol_chat_id)
                 VALUES ($1, $2, (SELECT id FROM roles_chat WHERE nombre = 'Cliente'))`,
                [chat.id, usuarioId]
            );
        }
        return chat;
    });
};

export const buscarChatPorId = (id: number) => {
    return db.oneOrNone<ChatRow>('SELECT ' + COLUMNAS_CHAT + ' FROM chats WHERE id = $1', [id]);
};

export const buscarChatPorConsulta = (consultaId: number) => {
    return db.oneOrNone<ChatRow>('SELECT ' + COLUMNAS_CHAT + ' FROM chats WHERE consulta_id = $1', [consultaId]);
};

// el nombre del rol que tiene la persona en la sala, o null si no participa
export const buscarRolDeParticipante = async (chatId: number, usuarioId: string) => {
    const fila = await db.oneOrNone<{ nombre: string }>(
        `SELECT r.nombre
         FROM participantes p
         JOIN roles_chat r ON r.id = p.rol_chat_id
         WHERE p.chat_id = $1 AND p.usuario_id = $2`,
        [chatId, usuarioId]
    );
    if (fila === null) {
        return null;
    }
    return fila.nombre;
};
