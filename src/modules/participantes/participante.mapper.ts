import { type ParticipanteRow } from './participante.repository.ts';

export const toParticipanteDto = (fila: ParticipanteRow) => ({
    id: fila.id,
    chat_id: fila.chat_id,
    usuario_id: fila.usuario_id,
    rol_chat_id: fila.rol_chat_id,
    rol_chat_nombre: fila.rol_chat_nombre,
});
