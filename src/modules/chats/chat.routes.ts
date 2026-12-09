import { Router } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler.ts';
import { validateRequest } from '../../core/middlewares/validateRequest.ts';
import { crearChatSchema, obtenerChatSchema, obtenerChatPorConsultaSchema, sumarTecnicoSchema } from './chat.schema.ts';
import { crear, obtener, obtenerPorConsulta, sumarTecnico } from './chat.controller.ts';
import { listarMensajesSchema, enviarMensajeSchema, listarDeInvitadoSchema, enviarDeInvitadoSchema } from '../mensajes/mensaje.schema.ts';
import { listar as listarMensajes, enviar as enviarMensaje, listarDeInvitado, enviarDeInvitado } from '../mensajes/mensaje.controller.ts';
import { listar as listarAdjuntos } from '../adjuntos/adjunto.controller.ts';
import {
    listarParticipantesSchema,
    agregarParticipanteSchema,
    quitarParticipanteSchema,
} from '../participantes/participante.schema.ts';
import {
    listar as listarParticipantes,
    agregar as agregarParticipante,
    quitar as quitarParticipante,
} from '../participantes/participante.controller.ts';
import { requierePermiso } from '../../core/middlewares/identidad.ts';
import { accesoAChat, accesoAChatDeConsulta, puedeResponder } from './chat.acceso.ts';

const router = Router();

// las rutas fijas (por ejemplo /consulta/:consulta_id) tienen que ir antes de /:chat_id:
// si no, express leeria "consulta" como si fuera un id

// uso interno: lo llama el servicio cuando se crea una consulta. el gateway no expone esta ruta hacia afuera
router.post('/', validateRequest(crearChatSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'Crea la sala de una consulta (uso interno, el gateway no la expone)'
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: {
                consulta_id: { type: 'integer', example: 12 },
                usuario_id: { type: 'string', nullable: true, example: '8d2b2a5e-5a3e-4d0e-9d9b-3b1c1f0a7c11' },
                mensaje_inicial: { type: 'string', example: 'La central marca falla de lazo' }
            }
        } } }
    } */
    // #swagger.responses[201] = { description: 'Sala creada' }
    // #swagger.responses[400] = { description: 'Datos inválidos' }
    // #swagger.responses[409] = { description: 'Esa consulta ya tiene sala' }
    return crear(req, res);
}));

// uso interno: lo llama tickets al asignar la consulta, para que ese tecnico entre a la sala
router.post('/internos/participantes', validateRequest(sumarTecnicoSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'Suma al tecnico asignado a la sala (uso interno, el gateway no la expone)'
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: {
                consulta_id: { type: 'integer', example: 12 },
                usuario_id: { type: 'string', example: '8d2b2a5e-5a3e-4d0e-9d9b-3b1c1f0a7c11' }
            }
        } } }
    } */
    // #swagger.responses[200] = { description: 'Sala de la consulta' }
    return sumarTecnico(req, res);
}));

// el invitado no tiene sesion: la llave de su sala es el codigo que recibio al crear la consulta
router.get('/invitado/:codigo/mensajes', validateRequest(listarDeInvitadoSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'Mensajes de la sala de un invitado, del más reciente al más antiguo'
    // #swagger.parameters['codigo'] = { description: 'Código de la sala' }
    // #swagger.responses[200] = { description: 'Lista paginada de mensajes' }
    // #swagger.responses[404] = { description: 'No hay sala con ese código' }
    return listarDeInvitado(req, res);
}));

router.post('/invitado/:codigo/mensajes', validateRequest(enviarDeInvitadoSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'El invitado escribe en su sala'
    // #swagger.parameters['codigo'] = { description: 'Código de la sala' }
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: { contenido: { type: 'string', example: '¿Qué cámaras me recomiendan?' } }
        } } }
    } */
    // #swagger.responses[201] = { description: 'Mensaje enviado' }
    // #swagger.responses[404] = { description: 'No hay sala con ese código' }
    return enviarDeInvitado(req, res);
}));

router.get('/consulta/:consulta_id', validateRequest(obtenerChatPorConsultaSchema), accesoAChatDeConsulta, asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'Devuelve la sala de una consulta. La sala se crea al crear la consulta, así que justo después puede responder 404'
    // #swagger.parameters['consulta_id'] = { description: 'Id de la consulta' }
    // #swagger.responses[200] = { description: 'Sala' }
    // #swagger.responses[404] = { description: 'No existe' }
    return obtenerPorConsulta(req, res);
}));

router.get('/:chat_id', validateRequest(obtenerChatSchema), accesoAChat, asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'Devuelve una sala'
    // #swagger.parameters['chat_id'] = { description: 'Id de la sala' }
    // #swagger.responses[200] = { description: 'Sala' }
    // #swagger.responses[404] = { description: 'No existe' }
    return obtener(req, res);
}));

router.get('/:chat_id/mensajes', validateRequest(listarMensajesSchema), accesoAChat, asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'Lista los mensajes de una sala, del más reciente al más antiguo'
    // #swagger.parameters['chat_id'] = { description: 'Id de la sala' }
    // #swagger.parameters['page'] = { in: 'query', type: 'integer', description: 'Página, empieza en 0. La 0 trae los últimos mensajes' }
    // #swagger.parameters['limit'] = { in: 'query', type: 'integer', description: 'Cantidad por página, máximo 100' }
    // #swagger.responses[200] = { description: 'Lista paginada de mensajes con sus adjuntos' }
    // #swagger.responses[404] = { description: 'La sala no existe' }
    return listarMensajes(req, res);
}));

router.post('/:chat_id/mensajes', validateRequest(enviarMensajeSchema), accesoAChat, puedeResponder, asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'Envia un mensaje a la sala'
    // #swagger.parameters['chat_id'] = { description: 'Id de la sala' }
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: { contenido: { type: 'string', example: 'Voy a revisar el cableado' } }
        } } }
    } */
    // #swagger.responses[201] = { description: 'Mensaje enviado' }
    // #swagger.responses[403] = { description: 'El empleado no tiene RESPONDER_CHAT' }
    // #swagger.responses[404] = { description: 'La sala no existe o quien pide no participa' }
    return enviarMensaje(req, res);
}));

router.get('/:chat_id/adjuntos', validateRequest(obtenerChatSchema), accesoAChat, asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'Lista los adjuntos de todos los mensajes de una sala'
    // #swagger.parameters['chat_id'] = { description: 'Id de la sala' }
    // #swagger.responses[200] = { description: 'Lista de adjuntos' }
    // #swagger.responses[404] = { description: 'La sala no existe' }
    return listarAdjuntos(req, res);
}));

router.get('/:chat_id/participantes', validateRequest(listarParticipantesSchema), accesoAChat, asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'Lista los participantes de una sala con su rol'
    // #swagger.parameters['chat_id'] = { description: 'Id de la sala' }
    // #swagger.responses[200] = { description: 'Lista de participantes' }
    // #swagger.responses[404] = { description: 'La sala no existe' }
    return listarParticipantes(req, res);
}));

// sumar o sacar gente de una sala es de quien supervisa todas las consultas
router.post('/:chat_id/participantes', requierePermiso('VER_TODAS_CONSULTAS'), validateRequest(agregarParticipanteSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'Agrega un participante a una sala'
    // #swagger.parameters['chat_id'] = { description: 'Id de la sala' }
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: {
                usuario_id: { type: 'string', example: '8d2b2a5e-5a3e-4d0e-9d9b-3b1c1f0a7c11' },
                rol_chat_id: { type: 'integer', example: 4 }
            }
        } } }
    } */
    // #swagger.responses[201] = { description: 'Participante agregado' }
    // #swagger.responses[400] = { description: 'Datos inválidos o el rol no existe' }
    // #swagger.responses[404] = { description: 'La sala no existe' }
    // #swagger.responses[409] = { description: 'Esa persona ya participa en la sala' }
    return agregarParticipante(req, res);
}));

router.delete('/:chat_id/participantes/:usuario_id', requierePermiso('VER_TODAS_CONSULTAS'), validateRequest(quitarParticipanteSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Chats']
    // #swagger.summary = 'Quita a una persona de una sala'
    // #swagger.parameters['chat_id'] = { description: 'Id de la sala' }
    // #swagger.parameters['usuario_id'] = { description: 'UUID del usuario' }
    // #swagger.responses[204] = { description: 'Participante quitado' }
    // #swagger.responses[404] = { description: 'La sala no existe o la persona no participa' }
    return quitarParticipante(req, res);
}));

export default router;
