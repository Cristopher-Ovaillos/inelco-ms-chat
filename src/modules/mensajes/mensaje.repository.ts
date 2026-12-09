import { db } from '../../config/database.ts';

export interface MensajeRow {
    id: number;
    chat_id: number;
    usuario_id: string | null;
    tipo_remitente: string;
    contenido: string;
    fecha_envio: Date;
}

// del mas reciente al mas antiguo: la pagina 0 trae los ultimos mensajes.
// el id desempata los mensajes enviados en el mismo instante
export const listarMensajes = async (chatId: number, limit: number, offset: number) => {
    const filas = await db.any<MensajeRow>(
        `SELECT id, chat_id, usuario_id, tipo_remitente, contenido, fecha_envio
         FROM mensajes
         WHERE chat_id = $1
         ORDER BY fecha_envio DESC, id DESC
         LIMIT $2 OFFSET $3`,
        [chatId, limit, offset]
    );
    // COUNT vuelve como texto (es bigint): se pasa a numero
    const resultado = await db.one<{ total: string }>(
        'SELECT COUNT(*) AS total FROM mensajes WHERE chat_id = $1',
        [chatId]
    );
    return { filas, total: Number(resultado.total) };
};

// el autor sale de la sesion y el tipo es siempre usuario: nadie puede escribir como la ia o el sistema
export const crearMensaje = (chatId: number, usuarioId: string | null, contenido: string) => {
    return db.one<MensajeRow>(
        `INSERT INTO mensajes (chat_id, usuario_id, tipo_remitente, contenido)
         VALUES ($1, $2, 'usuario', $3)
         RETURNING id, chat_id, usuario_id, tipo_remitente, contenido, fecha_envio`,
        [chatId, usuarioId, contenido]
    );
};
