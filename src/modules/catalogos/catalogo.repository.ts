import { db } from '../../config/database.ts';

export interface RolChatRow {
    id: number;
    nombre: string;
}

export const listarRolesChat = () => {
    return db.any<RolChatRow>('SELECT id, nombre FROM roles_chat ORDER BY id');
};
