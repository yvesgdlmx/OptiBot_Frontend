import { useEffect, useRef, useState } from 'react'
import {
    ArrowLeft,
    Bot,
    CheckCheck,
    Info,
    MessageCircle,
    Send,
    UserRound,
    Trash2,
} from 'lucide-react'
import useAuth from '../hooks/useAuth.jsx'
import SolicitarEliminacion from './SolicitarEliminacion.jsx'
import EditorMensaje from './EditorMensaje.jsx'
import useConversaciones from '../hooks/useConversaciones.jsx'
import { formatearFecha, formatearHora } from '../helpers/fechas.js'
import Avatar from './Avatar.jsx'
import BotonIcono from './BotonIcono.jsx'

const estadosMensaje = {
    cancelado: 'Cancelado al cambiar la atención',
    pendiente: 'Pendiente',
    enviando: 'Enviando',
    aceptado: 'Aceptado por WhatsApp',
    fallido: 'Envío rechazado',
    incierto: 'Entrega incierta: no reenviar sin revisar',
    simulado: 'Simulado: no enviado a WhatsApp',
}
const entregas = {
    enviado: 'Enviado',
    entregado: 'Entregado',
    leido: 'Leído',
    fallido: 'No entregado',
}

function ChatConversacion({ conversacion, abrirFicha, volver }) {
    const { auth } = useAuth()
    const [solicitudAbierta, setSolicitudAbierta] = useState(false)
    const { cambiarEstado, enviarMensaje, cargarAnteriores, ocupado, marcarLectura } =
        useConversaciones()
    const [borrador, establecerBorrador] = useState('')
    const solicitud = useRef(null)
    const finalMensajes = useRef(null)
    const contenedorMensajes = useRef(null)
    const ultimoId = conversacion.mensajes.at(-1)?.id

    useEffect(() => {
        // Desplazar solo los mensajes, sin mover el panel ni las barras laterales.
        const contenedor = contenedorMensajes.current
        if (contenedor) {
            contenedor.scrollTop = contenedor.scrollHeight
        }
    }, [ultimoId])

    useEffect(() => {
        const registrarLectura = () => {
            // Un chat oculto en movil o una pestaña en segundo plano no se considera abierto.
            if (
                ultimoId &&
                document.visibilityState === 'visible' &&
                finalMensajes.current?.getClientRects().length
            ) {
                marcarLectura(conversacion.id, ultimoId)
            }
        }
        registrarLectura()
        document.addEventListener('visibilitychange', registrarLectura)
        window.addEventListener('focus', registrarLectura)
        window.addEventListener('resize', registrarLectura)
        return () => {
            document.removeEventListener('visibilitychange', registrarLectura)
            window.removeEventListener('focus', registrarLectura)
            window.removeEventListener('resize', registrarLectura)
        }
    }, [conversacion, ultimoId, marcarLectura])

    const manejarEnvio = async (evento) => {
        evento.preventDefault()
        const texto = borrador.trim()
        if (!texto || ocupado || !conversacion.ventanaAbierta) {
            return
        }

        if (!solicitud.current || solicitud.current.texto !== texto) {
            solicitud.current = { texto, id: crypto.randomUUID() }
        }
        const resultado = await enviarMensaje(conversacion.id, texto, solicitud.current.id)
        if (resultado.success) {
            establecerBorrador('')
            solicitud.current = null
        }
    }

    const accion = (valor) => cambiarEstado(conversacion.id, valor)
    const mia = conversacion.estado === 'mia'

    return (
        <section
            aria-label={`Chat con ${conversacion.nombre}`}
            className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden"
        >
            <header className="flex min-h-[74px] shrink-0 items-center justify-between gap-2 border-b border-borde px-3 lg:px-5">
                <div className="flex min-w-0 items-center gap-3">
                    <BotonIcono
                        icono={ArrowLeft}
                        etiqueta="Volver a conversaciones"
                        onClick={volver}
                        className="lg:hidden"
                    />
                    <Avatar nombre={conversacion.nombre} identificador={conversacion.id} />
                    <div className="min-w-0">
                        <h2 className="truncate text-[13px] font-semibold">
                            {conversacion.nombre}
                        </h2>
                        <p className="mt-1 text-[13px] text-secundario">{conversacion.vacante}</p>
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                    {auth.rol === 'admin' && (
                        <BotonIcono
                            icono={Trash2}
                            etiqueta="Solicitar eliminación de la conversación"
                            onClick={() => setSolicitudAbierta(true)}
                        />
                    )}
                    <button
                        type="button"
                        disabled={ocupado || !conversacion.puedeGestionar}
                        onClick={() =>
                            accion(conversacion.estado === 'resuelta' ? 'tomar' : 'resolver')
                        }
                        className="flex items-center gap-1.5 rounded-lg border border-borde px-2.5 py-2 text-[13px] font-medium hover:bg-suave disabled:opacity-40"
                    >
                        <CheckCheck size={13} />
                        <span className="max-sm:hidden">
                            {conversacion.estado === 'resuelta' ? 'Reabrir' : 'Resolver'}
                        </span>
                    </button>
                    <BotonIcono
                        icono={Info}
                        etiqueta="Ver ficha del candidato"
                        onClick={abrirFicha}
                    />
                </div>
            </header>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borde bg-[#fafcff] px-5 py-2.5 text-[13px] text-secundario">
                <span className="flex items-center gap-1.5">
                    {mia ? <UserRound size={13} /> : <Bot size={13} />}
                    {mia
                        ? 'Estás atendiendo esta conversación · Bot pausado'
                        : conversacion.estado === 'bot'
                          ? 'Bot de reclutamiento activo'
                          : conversacion.estado === 'resuelta'
                            ? 'Conversación resuelta'
                            : conversacion.responsable
                              ? `Atiende: ${conversacion.responsable}`
                              : 'Esperando atención humana'}
                </span>
                {conversacion.simulacion && (
                    <span className="text-amber-700">WhatsApp en modo simulado</span>
                )}
            </div>
            <div
                ref={contenedorMensajes}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 lg:px-6"
            >
                {conversacion.hayAnteriores && (
                    <button
                        type="button"
                        disabled={ocupado}
                        onClick={cargarAnteriores}
                        className="mb-5 w-full text-center text-[13px] text-primario"
                    >
                        Cargar mensajes anteriores
                    </button>
                )}
                {conversacion.mensajes.map((mensaje, indice) => (
                    <div key={mensaje.id}>
                        {(indice === 0 ||
                            formatearFecha(mensaje.fecha) !==
                                formatearFecha(conversacion.mensajes[indice - 1].fecha)) && (
                            <div className="mb-7 flex items-center gap-4">
                                <span className="h-px flex-1 bg-borde" />
                                <span className="text-[13px] text-secundario">
                                    {formatearFecha(mensaje.fecha)}
                                </span>
                                <span className="h-px flex-1 bg-borde" />
                            </div>
                        )}
                        <div
                            className={`mb-6 flex gap-2.5 ${mensaje.tipo === 'saliente' ? 'justify-end' : ''}`}
                        >
                            {mensaje.tipo === 'entrante' && (
                                <span className="mt-1">
                                    <Avatar
                                        nombre={conversacion.nombre}
                                        identificador={conversacion.id}
                                    />
                                </span>
                            )}
                            <div className="min-w-0 max-w-[85%] sm:max-w-[80%]">
                                <p
                                    className={`mb-1.5 text-[12px] font-medium text-secundario ${mensaje.tipo === 'saliente' ? 'text-right' : ''}`}
                                >
                                    {mensaje.tipo === 'saliente'
                                        ? mensaje.autor
                                        : conversacion.nombre}
                                </p>
                                <p
                                    className={`whitespace-pre-wrap rounded-2xl px-4 py-3 text-[13px] leading-[1.8] [overflow-wrap:anywhere] ${mensaje.tipo === 'saliente' ? 'rounded-tr-sm bg-suave' : 'rounded-tl-sm bg-[#f3f5f9]'}`}
                                >
                                    {mensaje.texto}
                                </p>
                                <p
                                    className={`mt-1.5 text-[12px] ${['incierto', 'fallido'].includes(mensaje.procesamiento) || mensaje.entrega === 'fallido' ? 'text-red-700' : 'text-secundario'} ${mensaje.tipo === 'saliente' ? 'text-right' : ''}`}
                                >
                                    {formatearHora(mensaje.fecha)}
                                    {mensaje.tipo === 'saliente' &&
                                        ` · ${entregas[mensaje.entrega] || estadosMensaje[mensaje.procesamiento] || 'Pendiente'}`}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
                <div ref={finalMensajes} />
            </div>
            <div className="shrink-0 border-t border-borde p-4">
                {!mia ? (
                    <div className="rounded-xl border border-borde bg-[#f8faff] p-4">
                        <p className="text-[13px] font-medium">
                            {conversacion.estado === 'resuelta'
                                ? 'Esta conversación está resuelta'
                                : 'Atención del equipo de reclutamiento'}
                        </p>
                        <p className="mt-1 text-[13px] leading-5 text-secundario">
                            {conversacion.puedeGestionar
                                ? 'Al tomar la conversación, el bot dejará de responder.'
                                : 'Otro reclutador está atendiendo este chat.'}
                        </p>
                        <button
                            type="button"
                            disabled={ocupado || !conversacion.puedeGestionar}
                            onClick={() => accion('tomar')}
                            className="mt-3 rounded-lg bg-primario px-4 py-2 text-[13px] font-medium text-white hover:bg-profundo disabled:opacity-40"
                        >
                            {conversacion.estado === 'resuelta'
                                ? 'Reabrir conversación'
                                : 'Tomar conversación'}
                        </button>
                    </div>
                ) : (
                    <form
                        onSubmit={manejarEnvio}
                        className="rounded-xl border border-borde bg-white"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borde px-3 py-2">
                            <span className="flex items-center gap-1.5 text-[13px] font-medium text-primario">
                                <MessageCircle size={13} />
                                WhatsApp
                            </span>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    disabled={ocupado}
                                    onClick={() => accion('liberar')}
                                    className="text-[13px] text-secundario"
                                >
                                    Liberar
                                </button>
                                <button
                                    type="button"
                                    disabled={ocupado}
                                    onClick={() => accion('bot')}
                                    className="text-[13px] text-primario"
                                >
                                    Devolver al bot
                                </button>
                            </div>
                        </div>
                        {!conversacion.ventanaAbierta && (
                            <p role="status" className="p-3 text-[13px] text-amber-800">
                                La ventana de 24 horas terminó. Espera un nuevo mensaje del
                                candidato para responder.
                            </p>
                        )}
                        <label htmlFor="mensaje" className="sr-only">
                            Escribe tu mensaje
                        </label>
                        <EditorMensaje
                            value={borrador}
                            disabled={ocupado || !conversacion.ventanaAbierta}
                            onChange={establecerBorrador}
                        />
                        <div className="flex items-center justify-between gap-2 px-3 pb-3">
                            <span className="text-[12px] text-secundario">
                                {conversacion.simulacion
                                    ? 'Envío simulado'
                                    : 'Responder por WhatsApp'}
                            </span>
                            <button
                                type="submit"
                                disabled={
                                    ocupado || !borrador.trim() || !conversacion.ventanaAbierta
                                }
                                className="flex items-center gap-2 rounded-lg bg-primario px-3 py-2 text-[13px] font-medium text-white disabled:opacity-40"
                            >
                                {ocupado ? 'Procesando...' : 'Enviar'}
                                <Send size={12} />
                            </button>
                        </div>
                    </form>
                )}
            </div>
            {solicitudAbierta && (
                <SolicitarEliminacion
                    conversacion={conversacion}
                    cerrar={() => setSolicitudAbierta(false)}
                />
            )}
        </section>
    )
}

export default ChatConversacion
