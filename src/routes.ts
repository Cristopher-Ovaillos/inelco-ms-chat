import {Router} from 'express';
import pingRoutes from './modules/ping/ping.routes.ts';
import chatRoutes from './modules/chats/chat.routes.ts';
import rolChatRoutes from './modules/catalogos/rolChat.routes.ts';
import tipoRemitenteRoutes from './modules/catalogos/tipoRemitente.routes.ts';
const router = Router();

// registrar los modulos aca, swagger documenta lo que se monte en este archivo
router.use('/ping', pingRoutes);
router.use('/chats', chatRoutes);
router.use('/roles-chat', rolChatRoutes);
router.use('/tipos-remitente', tipoRemitenteRoutes);
export default router;
