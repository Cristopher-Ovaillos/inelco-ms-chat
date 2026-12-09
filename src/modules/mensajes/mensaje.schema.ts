import { z } from 'zod';
import { paginacionQuery } from '../../core/utils/query.ts';

export const listarMensajesSchema = z.object({
    params: z.object({
        chat_id: z.coerce.number('El chat debe ser un número').int().positive('El chat debe ser un id válido'),
    }),
    query: z.object({
        ...paginacionQuery,
    }),
});

export type ListarMensajesQuery = z.infer<typeof listarMensajesSchema>['query'];

export const enviarMensajeSchema = z.object({
    params: z.object({
        chat_id: z.coerce.number('El chat debe ser un número').int().positive('El chat debe ser un id válido'),
    }),
    body: z.object({
        contenido: z.string().trim().min(1, 'El mensaje no puede estar vacío').max(2000),
    }),
});

const codigo = z.uuid('El enlace de la conversación no es válido');

export const listarDeInvitadoSchema = z.object({
    params: z.object({ codigo: codigo }),
});

export const enviarDeInvitadoSchema = z.object({
    params: z.object({ codigo: codigo }),
    body: z.object({
        contenido: z.string().trim().min(1, 'El mensaje no puede estar vacío').max(2000),
    }),
});
