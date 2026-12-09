import { z } from 'zod';

export const crearChatSchema = z.object({
    body: z.object({
        consulta_id: z.number('consulta_id debe ser un número').int().positive(),
        // null = la consulta es de un invitado, que no tiene usuario
        usuario_id: z.uuid('usuario_id debe ser un UUID').nullable(),
        // el problema que conto al crear la consulta
        mensaje_inicial: z.string().trim().max(2000).optional(),
    }),
});

export const obtenerChatSchema = z.object({
    params: z.object({
        chat_id: z.coerce.number('El chat debe ser un número').int().positive('El chat debe ser un id válido'),
    }),
});

export const obtenerChatPorConsultaSchema = z.object({
    params: z.object({
        consulta_id: z.coerce.number('La consulta debe ser un número').int().positive('La consulta debe ser un id válido'),
    }),
});

export type CrearChatDto = z.infer<typeof crearChatSchema>['body'];

export const sumarTecnicoSchema = z.object({
    body: z.object({
        consulta_id: z.number('consulta_id debe ser un número').int().positive(),
        usuario_id: z.uuid('usuario_id debe ser un UUID'),
    }),
});

export type SumarTecnicoDto = z.infer<typeof sumarTecnicoSchema>['body'];
