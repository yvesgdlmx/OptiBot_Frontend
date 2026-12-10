import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
    ArrowLeft,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    ShieldCheck,
    Trash2,
} from 'lucide-react'
import useAuth from '../hooks/useAuth.jsx'
import useEliminaciones from '../hooks/useEliminaciones.jsx'
import Avatar from '../components/Avatar.jsx'
import SolicitarEliminacion from '../components/SolicitarEliminacion.jsx'
import { formatearFecha, formatearHora } from '../helpers/fechas.js'

const estados = {
    pendiente: 'Pendiente',
    ejecutada: 'Eliminada',
    rechazada: 'Rechazada',
    restaurada: 'Restaurada',
}
const acciones = {
    solicitada: 'Autorización del administrador',
    eliminada: 'Eliminación ejecutada',
    rechazada: 'Solicitud rechazada',
    restaurada: 'Restauración manual',
    reactivada: 'Reactivación por mensaje nuevo',
}

function DecisionEliminacion({ solicitud }) {
    const { resolver, guardando } = useEliminaciones()
    const [accion, setAccion] = useState('')
    const [motivo, setMotivo] = useState('')
    const [confirmacion, setConfirmacion] = useState('')
    const [error, setError] = useState('')
    const enviar = async (evento) => {
        evento.preventDefault()
        setError('')
        const resultado = await resolver(solicitud.id, accion, motivo, confirmacion)
        if (resultado.success) {
            setAccion('')
            setMotivo('')
            setConfirmacion('')
        } else {
            setError(resultado.msg)
        }
    }
    return (
        <section className="border-t border-borde px-6 py-7 sm:px-8">
            <h3 className="text-base font-semibold">Revisión del programador</h3>
            {accion ? (
                <form onSubmit={enviar} className="mt-4 space-y-4">
                    <p className="rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-800">
                        {accion === 'eliminar'
                            ? 'Se borrarán definitivamente la conversación, los mensajes, las notas, las lecturas, el estado del bot y sus postulaciones. El contacto se eliminará si no tiene otras conversaciones. Esta acción no permite restauración.'
                            : 'La conversación se conservará. Indica por qué rechazas la solicitud.'}
                    </p>
                    <label className="block text-sm font-medium" htmlFor="motivo-decision">
                        Motivo de tu decisión
                    </label>
                    <textarea
                        id="motivo-decision"
                        value={motivo}
                        onChange={(evento) => setMotivo(evento.target.value)}
                        disabled={guardando}
                        minLength={5}
                        maxLength={1000}
                        required
                        rows={3}
                        className="campo resize-y py-3"
                    />
                    {accion === 'eliminar' && (
                        <div>
                            <label
                                htmlFor="confirmar-eliminacion"
                                className="mb-2 block text-sm font-medium"
                            >
                                Escribe ELIMINAR para confirmar
                            </label>
                            <input
                                id="confirmar-eliminacion"
                                autoComplete="off"
                                value={confirmacion}
                                onChange={(evento) => setConfirmacion(evento.target.value)}
                                required
                                disabled={guardando}
                                className="campo h-11"
                            />
                        </div>
                    )}
                    {error && (
                        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="submit"
                            disabled={
                                guardando ||
                                motivo.trim().length < 5 ||
                                (accion === 'eliminar' && confirmacion !== 'ELIMINAR')
                            }
                            className={`rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:opacity-40 ${accion === 'eliminar' ? 'bg-red-600 hover:bg-red-700' : 'bg-primario hover:bg-profundo'}`}
                        >
                            {guardando
                                ? 'Procesando...'
                                : accion === 'eliminar'
                                  ? 'Eliminar definitivamente'
                                  : 'Confirmar rechazo'}
                        </button>
                        <button
                            type="button"
                            disabled={guardando}
                            onClick={() => {
                                setAccion('')
                                setError('')
                                setConfirmacion('')
                            }}
                            className="rounded-lg border border-borde px-4 py-2.5 text-sm"
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            ) : (
                <div className="mt-4 space-y-4">
                    {solicitud.tipo === 'recuperable' && solicitud.conversacion.id && (
                        <p className="rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                            Esta autorización era para un borrado recuperable. Un administrador debe
                            enviar una nueva autorización definitiva antes de eliminar los datos.
                        </p>
                    )}
                    {solicitud.estado === 'pendiente' && (
                        <div className="flex flex-wrap gap-3">
                            {solicitud.tipo === 'definitiva' && (
                                <button
                                    type="button"
                                    onClick={() => setAccion('eliminar')}
                                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700"
                                >
                                    <Trash2 size={17} />
                                    Eliminar definitivamente
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setAccion('rechazar')}
                                className="rounded-lg border border-borde px-4 py-2.5 text-sm"
                            >
                                Rechazar solicitud
                            </button>
                        </div>
                    )}
                    {solicitud.estado !== 'pendiente' && (
                        <p className="text-sm text-secundario">Esta solicitud ya fue atendida.</p>
                    )}
                </div>
            )}
        </section>
    )
}

function Eliminaciones() {
    const { auth, cerrarSesionAuth } = useAuth()
    const [errorSesion, setErrorSesion] = useState('')
    const [nuevaAutorizacion, setNuevaAutorizacion] = useState(null)
    const salir = async () => {
        try {
            await cerrarSesionAuth()
        } catch {
            setErrorSesion('No se pudo cerrar la sesión. Intenta de nuevo')
        }
    }
    const {
        solicitudes,
        estado,
        filtrar,
        pagina,
        setPagina,
        total,
        hayMas,
        cargando,
        error,
        aviso,
        actualizar,
        guardando,
    } = useEliminaciones()
    const [seleccionId, setSeleccionId] = useState(null)
    const [verDetalle, setVerDetalle] = useState(false)
    const seleccionada =
        solicitudes.find((solicitud) => solicitud.id === seleccionId) || solicitudes[0]
    return (
        <main className="fondo-lateral flex h-full min-h-0 min-w-0 overflow-hidden">
            <section
                className={`flex min-h-0 w-full shrink-0 flex-col overflow-hidden border-r border-borde lg:w-[300px] xl:w-[340px] ${verDetalle ? 'hidden lg:flex' : ''}`}
                aria-label="Solicitudes de eliminación"
            >
                <header className="flex min-h-[74px] shrink-0 items-center justify-between gap-3 border-b border-borde px-5">
                    <div>
                        <h1 className="text-base font-semibold">Eliminaciones</h1>
                        <p className="mt-1 text-[13px] text-secundario">
                            Autorizaciones y seguimiento
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={actualizar}
                        disabled={cargando || guardando}
                        aria-label="Actualizar solicitudes"
                        className="rounded-lg border border-borde p-2.5 text-secundario disabled:opacity-40"
                    >
                        <RefreshCw size={17} />
                    </button>
                </header>
                <div className="space-y-3 border-b border-borde p-4">
                    <div className="flex items-center justify-between gap-3 md:hidden">
                        {auth.rol === 'admin' && (
                            <Link
                                to="/panel/conversaciones"
                                className="block text-sm text-primario md:hidden"
                            >
                                Volver a conversaciones
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={salir}
                            className="ml-auto text-sm text-secundario"
                        >
                            Cerrar sesión
                        </button>
                    </div>
                    <label className="flex items-center gap-3 text-sm text-secundario">
                        Estado
                        <select
                            value={estado}
                            disabled={guardando}
                            onChange={(evento) => filtrar(evento.target.value)}
                            className="h-10 rounded-lg border border-borde bg-white px-3 text-sm"
                        >
                            <option value="pendiente">Pendientes</option>
                            <option value="ejecutada">Eliminadas</option>
                            <option value="rechazada">Rechazadas</option>
                            <option value="restaurada">Restauradas</option>
                            <option value="todas">Todas</option>
                        </select>
                    </label>
                </div>
                {(error || errorSesion) && (
                    <p role="alert" className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                        {errorSesion || error}
                    </p>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto">
                    {solicitudes.map((solicitud) => (
                        <button
                            type="button"
                            key={solicitud.id}
                            disabled={guardando}
                            onClick={() => {
                                setSeleccionId(solicitud.id)
                                setVerDetalle(true)
                            }}
                            className={`flex w-full items-start gap-3 border-b border-borde px-5 py-5 text-left hover:bg-suave disabled:opacity-40 ${seleccionada?.id === solicitud.id ? 'bg-suave' : ''}`}
                        >
                            <Avatar
                                nombre={solicitud.conversacion.nombre}
                                identificador={solicitud.conversacion.id}
                            />
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-semibold">
                                    {solicitud.conversacion.nombre}
                                </span>
                                <span className="mt-1 block truncate text-[13px] text-secundario">
                                    {solicitud.solicitante}
                                </span>
                                <span className="mt-2 flex justify-between gap-2 text-[12px] text-secundario">
                                    <span className="font-medium text-primario">
                                        {estados[solicitud.estado]}
                                    </span>
                                    <span>{formatearFecha(solicitud.fecha)}</span>
                                </span>
                            </span>
                        </button>
                    ))}
                    {cargando && (
                        <p role="status" className="p-5 text-sm text-secundario">
                            Actualizando solicitudes...
                        </p>
                    )}
                    {!cargando && !error && !solicitudes.length && (
                        <p className="p-6 text-sm leading-6 text-secundario">
                            No hay solicitudes en este estado. Los administradores pueden autorizar
                            una desde el encabezado de cada chat.
                        </p>
                    )}
                </div>
                <footer className="flex items-center justify-between border-t border-borde p-4 text-[13px] text-secundario">
                    <span>
                        {total} solicitudes · Pág. {pagina}
                    </span>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={pagina === 1 || cargando || guardando}
                            aria-label="Página anterior"
                            onClick={() => setPagina(pagina - 1)}
                            className="rounded-lg border border-borde p-2 disabled:opacity-30"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            type="button"
                            disabled={!hayMas || cargando || guardando}
                            aria-label="Página siguiente"
                            onClick={() => setPagina(pagina + 1)}
                            className="rounded-lg border border-borde p-2 disabled:opacity-30"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </footer>
            </section>
            <section
                className={`min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${verDetalle ? 'flex' : 'hidden lg:flex'}`}
                aria-label="Revisión e historial"
            >
                <header className="flex min-h-[74px] shrink-0 items-center gap-3 border-b border-borde px-6">
                    <button
                        type="button"
                        aria-label="Volver a solicitudes"
                        disabled={guardando}
                        onClick={() => setVerDetalle(false)}
                        className="p-2 lg:hidden"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <ShieldCheck size={22} className="text-primario" />
                    <div>
                        <h2 className="text-sm font-semibold">Revisión e historial</h2>
                        <p className="mt-1 text-[13px] text-secundario">
                            Eliminación definitiva · Optimex
                        </p>
                    </div>
                </header>
                {aviso && (
                    <p
                        role="status"
                        className="flex items-center gap-2 border-b border-blue-100 bg-suave px-6 py-3 text-sm text-profundo"
                    >
                        <CheckCircle2 size={18} className="shrink-0" />
                        {aviso}
                    </p>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto">
                    {seleccionada ? (
                        <div className="min-h-full">
                            <div className="space-y-3 border-b border-borde px-6 py-7 sm:px-8">
                                <p className="text-[13px] font-medium text-primario">
                                    Solicitud #{seleccionada.id} · {estados[seleccionada.estado]}
                                </p>
                                <h3 className="break-words text-2xl font-semibold">
                                    {seleccionada.conversacion.nombre}
                                </h3>
                                <p className="text-sm text-secundario">
                                    {seleccionada.conversacion.telefono}
                                </p>
                                {auth.rol === 'admin' &&
                                    seleccionada.conversacion.id &&
                                    !seleccionada.conversacion.eliminada && (
                                        <Link
                                            to={`/panel/conversaciones/${seleccionada.conversacion.id}`}
                                            className="inline-block text-sm font-medium text-primario hover:underline"
                                        >
                                            Ver conversación
                                        </Link>
                                    )}
                            </div>
                            <div className="px-6 py-6 sm:px-8">
                                <h3 className="text-base font-semibold">
                                    Motivo autorizado por {seleccionada.solicitante}
                                </h3>
                                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-secundario">
                                    {seleccionada.motivo}
                                </p>
                            </div>
                            {auth.rol === 'admin' &&
                                seleccionada.tipo === 'recuperable' &&
                                seleccionada.conversacion.id && (
                                    <div className="px-6 pb-6 sm:px-8">
                                        <p className="mb-3 text-sm leading-6 text-secundario">
                                            Esta solicitud anterior autorizaba una eliminación
                                            recuperable. Para borrar los datos, envía una nueva
                                            autorización definitiva.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setNuevaAutorizacion(seleccionada.conversacion)
                                            }
                                            className="rounded-lg bg-primario px-4 py-2.5 text-sm font-medium text-white"
                                        >
                                            Autorizar eliminación definitiva
                                        </button>
                                    </div>
                                )}
                            {auth.rol === 'programador' ? (
                                <DecisionEliminacion
                                    key={`${seleccionada.id}-${seleccionada.estado}`}
                                    solicitud={seleccionada}
                                />
                            ) : (
                                <p className="mx-6 mb-6 rounded-xl bg-suave p-4 text-sm leading-6 text-profundo">
                                    El programador revisará esta autorización. Solo su cuenta puede
                                    ejecutar o rechazar la eliminación definitiva.
                                </p>
                            )}
                            <section className="border-t border-borde px-6 py-7 sm:px-8">
                                <h3 className="mb-6 text-base font-semibold">
                                    Historial de la solicitud
                                </h3>
                                <ol className="space-y-6 border-l border-borde pl-5">
                                    {seleccionada.eventos.map((evento) => (
                                        <li key={evento.id} className="relative">
                                            <span className="absolute top-1.5 -left-[25px] size-2 rounded-full bg-primario ring-4 ring-white" />
                                            <p className="text-sm font-semibold">
                                                {acciones[evento.accion]}
                                            </p>
                                            <p className="mt-1 text-[13px] text-secundario">
                                                {evento.actor} · {formatearFecha(evento.fecha)} ·{' '}
                                                {formatearHora(evento.fecha)}
                                            </p>
                                            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-secundario">
                                                {evento.motivo}
                                            </p>
                                        </li>
                                    ))}
                                </ol>
                            </section>
                        </div>
                    ) : (
                        <div className="flex min-h-full flex-col items-center justify-center gap-4 p-8 text-center text-secundario">
                            <ShieldCheck size={38} strokeWidth={1.4} />
                            <p className="text-sm">
                                Selecciona una solicitud para revisar su autorización e historial.
                            </p>
                        </div>
                    )}
                </div>
            </section>
            {nuevaAutorizacion && (
                <SolicitarEliminacion
                    conversacion={nuevaAutorizacion}
                    cerrar={() => setNuevaAutorizacion(null)}
                />
            )}
        </main>
    )
}

export default Eliminaciones
