import { type ChatRow } from './chat.repository.ts';

// las fechas salen de la base como Date y la API las devuelve como texto ISO
export const toChatDto = (fila: ChatRow) => {
    let fechaFin: string | null = null;
    if (fila.fecha_fin) {
        fechaFin = fila.fecha_fin.toISOString();
    }

    return {
        id: fila.id,
        consulta_id: fila.consulta_id,
        fecha_inicio: fila.fecha_inicio.toISOString(),
        fecha_fin: fechaFin,
    };
};
