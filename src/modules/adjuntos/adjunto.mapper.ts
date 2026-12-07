import { type AdjuntoRow } from './adjunto.repository.ts';

export const toAdjuntoDto = (fila: AdjuntoRow) => ({
    id: fila.id,
    mensaje_id: fila.mensaje_id,
    nombre_archivo: fila.nombre_archivo,
    tipo_archivo: fila.tipo_archivo,
    tamano: fila.tamano,
    fecha_carga: fila.fecha_carga.toISOString(),
});
