import { db } from '../../config/database.ts';

// url_almacenamiento no se incluye: es una direccion interna del almacenamiento y no se muestra
export interface AdjuntoRow {
    id: number;
    mensaje_id: number;
    nombre_archivo: string;
    tipo_archivo: string;
    tamano: number;
    fecha_carga: Date;
}

const COLUMNAS_ADJUNTO = 'a.id, a.mensaje_id, a.nombre_archivo, a.tipo_archivo, a.tamano, a.fecha_carga';

// todos los adjuntos de una sala: cada adjunto pertenece a un mensaje y el mensaje a la sala
export const listarAdjuntosDeChat = (chatId: number) => {
    return db.any<AdjuntoRow>(
        'SELECT ' + COLUMNAS_ADJUNTO +
        ' FROM adjuntos a JOIN mensajes m ON m.id = a.mensaje_id' +
        ' WHERE m.chat_id = $1 ORDER BY a.fecha_carga, a.id',
        [chatId]
    );
};

// los adjuntos de un grupo de mensajes, para armar la pagina de mensajes con una sola consulta.
// $1:csv de pg-promise convierte el arreglo en 1,2,3 para el IN (...)
export const listarAdjuntosDeMensajes = (mensajeIds: number[]) => {
    if (mensajeIds.length === 0) {
        return Promise.resolve([] as AdjuntoRow[]);
    }
    return db.any<AdjuntoRow>(
        'SELECT ' + COLUMNAS_ADJUNTO + ' FROM adjuntos a WHERE a.mensaje_id IN ($1:csv) ORDER BY a.fecha_carga, a.id',
        [mensajeIds]
    );
};
