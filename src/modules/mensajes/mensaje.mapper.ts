import { type MensajeRow } from './mensaje.repository.ts';
import { type AdjuntoRow } from '../adjuntos/adjunto.repository.ts';
import { toAdjuntoDto } from '../adjuntos/adjunto.mapper.ts';

// adjuntos son los del mensaje: el service los separa por mensaje antes de llamar aca
export const toMensajeDto = (fila: MensajeRow, adjuntos: AdjuntoRow[]) => ({
    id: fila.id,
    chat_id: fila.chat_id,
    usuario_id: fila.usuario_id,
    tipo_remitente: fila.tipo_remitente,
    contenido: fila.contenido,
    fecha_envio: fila.fecha_envio.toISOString(),
    adjuntos: adjuntos.map(toAdjuntoDto),
});
