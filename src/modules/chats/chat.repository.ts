import { db } from '../../config/database.ts';

export interface ChatRow {
    id: number;
    consulta_id: number;
    fecha_inicio: Date;
    fecha_fin: Date | null;
}

// al crear la sala ademas vuelve el codigo del invitado
export interface ChatNuevoRow extends ChatRow {
    codigo_invitado: string;
}

const COLUMNAS_CHAT = 'id, consulta_id, fecha_inicio, fecha_fin';

// la sala, su primer participante y el primer mensaje se guardan juntos: si falla uno no queda nada a medias.
// el cliente entra con el rol 'Cliente'. un invitado no tiene usuario, asi que no se agrega
export const crearChat = (consultaId: number, usuarioId: string | null, mensajeInicial?: string) => {
    return db.tx(async (t) => {
        const chat = await t.one<ChatNuevoRow>(
            'INSERT INTO chats (consulta_id) VALUES ($1) RETURNING codigo_invitado, ' + COLUMNAS_CHAT,
            [consultaId]
        );
        if (usuarioId !== null) {
            await t.none(
                `INSERT INTO participantes (chat_id, usuario_id, rol_chat_id)
                 VALUES ($1, $2, (SELECT id FROM roles_chat WHERE nombre = 'Cliente'))`,
                [chat.id, usuarioId]
            );
        }
        // la conversacion arranca con el problema. de un invitado queda sin usuario_id
        if (mensajeInicial) {
            await t.none(
                `INSERT INTO mensajes (chat_id, usuario_id, tipo_remitente, contenido)
                 VALUES ($1, $2, 'usuario', $3)`,
                [chat.id, usuarioId, mensajeInicial]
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

export const buscarChatPorCodigo = (codigo: string) => {
    return db.oneOrNone<ChatRow>('SELECT ' + COLUMNAS_CHAT + ' FROM chats WHERE codigo_invitado = $1', [codigo]);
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

// ON CONFLICT DO NOTHING deja repetir la llamada sin duplicar nada.
// el primer insert cubre las consultas que no tenian sala
export const sumarTecnico = (consultaId: number, usuarioId: string) => {
    return db.tx(async (t) => {
        await t.none('INSERT INTO chats (consulta_id) VALUES ($1) ON CONFLICT (consulta_id) DO NOTHING', [consultaId]);
        await t.none(
            `INSERT INTO participantes (chat_id, usuario_id, rol_chat_id)
             SELECT c.id, $2, r.id
             FROM chats c, roles_chat r
             WHERE c.consulta_id = $1 AND r.nombre = 'Tecnico'
             ON CONFLICT (chat_id, usuario_id) DO NOTHING`,
            [consultaId, usuarioId]
        );
    });
};
