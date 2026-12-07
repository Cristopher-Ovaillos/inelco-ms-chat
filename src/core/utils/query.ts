import { z } from 'zod';

// page empieza en 0 y limit llega hasta 100.
// se reparte con ...paginacionQuery dentro del z.object de cada listado
export const paginacionQuery = {
    page: z.coerce.number().int().min(0).default(0),
    limit: z.coerce.number().int().min(1).max(100).default(20),
};
