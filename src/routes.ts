import {Router} from 'express';
import { leerIdentidad } from './core/middlewares/identidad.ts';
import pingRoutes from './modules/ping/ping.routes.ts';
import chatRoutes from './modules/chats/chat.routes.ts';
import rolChatRoutes from './modules/catalogos/rolChat.routes.ts';
import tipoRemitenteRoutes from './modules/catalogos/tipoRemitente.routes.ts';
const router = Router();

// deja la identidad de quien pide en req.identidad para los guardias y los services
router.use(leerIdentidad);

// registrar los modulos aca, swagger documenta lo que se monte en este archivo
router.use('/ping', pingRoutes);
router.use('/chats', chatRoutes);
router.use('/roles-chat', rolChatRoutes);
router.use('/tipos-remitente', tipoRemitenteRoutes);
export default router;
