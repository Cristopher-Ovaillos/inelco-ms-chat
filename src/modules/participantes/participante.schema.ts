import { z } from 'zod';

const chatIdParam = z.coerce.number('El chat debe ser un número').int().positive('El chat debe ser un id válido');

export const listarParticipantesSchema = z.object({
    params: z.object({ chat_id: chatIdParam }),
});

export const agregarParticipanteSchema = z.object({
    params: z.object({ chat_id: chatIdParam }),
    body: z.object({
        usuario_id: z.uuid('usuario_id debe ser un UUID'),
        rol_chat_id: z.number('rol_chat_id debe ser un número').int().positive(),
    }),
});

export const quitarParticipanteSchema = z.object({
    params: z.object({
        chat_id: chatIdParam,
        usuario_id: z.uuid('usuario_id debe ser un UUID'),
    }),
});

export type AgregarParticipanteDto = z.infer<typeof agregarParticipanteSchema>['body'];
