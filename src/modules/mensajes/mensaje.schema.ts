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
