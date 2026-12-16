import { useEffect, useRef } from 'react'
import {
    CalendarDays,
    ExternalLink,
    FileHeart,
    History,
    ImageOff,
    Info,
    LoaderCircle,
    NotebookPen,
    RefreshCw,
    Save,
    UserRound,
    X,
} from 'lucide-react'

const fecha = (valor) =>
    new Date(valor).toLocaleString('es-MX', {
        timeZone: 'America/Mexico_City',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })

function ModalIncapacidad({
    folio,
    solicitud,
    imagen,
    errorFoto,
    error,
    aviso,
    configuracion,
    esAdmin,
    ocupado,
    cambiarSolicitud,
    guardar,
    cerrar,
    reintentarFoto,
    reintentarDetalle,
}) {
    const dialogo = useRef(null)

    useEffect(() => {
        const elemento = dialogo.current
        const anterior = document.activeElement
        elemento.showModal()
        return () => {
            elemento.close()
            if (anterior instanceof HTMLElement && anterior.isConnected) {
                anterior.focus({ preventScroll: true })
            }
        }
    }, [])

    return (
        <dialog
            ref={dialogo}
            aria-labelledby="titulo-incapacidad"
            aria-describedby="folio-incapacidad"
            className="modal-incapacidad fixed inset-0 m-auto w-[calc(100%_-_1.5rem)] max-w-[1120px] overflow-hidden rounded-2xl border border-white/80 bg-white p-0 text-tinta shadow-2xl backdrop:bg-slate-950/45 backdrop:backdrop-blur-sm sm:rounded-3xl"
            onCancel={(evento) => {
                evento.preventDefault()
                cerrar()
            }}
            onClick={(evento) => {
                if (evento.target !== evento.currentTarget) {
                    return
                }
                const rectangulo = evento.currentTarget.getBoundingClientRect()
                if (
                    evento.clientX < rectangulo.left ||
                    evento.clientX > rectangulo.right ||
                    evento.clientY < rectangulo.top ||
                    evento.clientY > rectangulo.bottom
                ) {
                    cerrar()
                }
            }}
        >
            <div className="flex max-h-[92dvh] flex-col">
                <header className="flex shrink-0 items-start justify-between gap-3 border-b border-borde px-5 py-5 sm:px-7">
                    <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-primario">
                            <FileHeart size={22} strokeWidth={1.7} />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[10px] font-semibold tracking-[0.16em] text-secundario uppercase">
                                Notificación de incapacidad
                            </p>
                            <h2
                                id="titulo-incapacidad"
                                className="mt-1 break-words text-lg leading-tight font-semibold tracking-tight sm:text-xl"
                            >
                                {solicitud?.nombre || 'Detalle de la notificación'}
                            </h2>
                            <p
                                id="folio-incapacidad"
                                className="mt-2 break-all font-mono text-[11px] text-secundario"
                            >
                                Folio {folio}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        aria-label="Cerrar detalle de incapacidad"
                        title="Cerrar"
                        disabled={ocupado}
                        onClick={cerrar}
                        className="flex size-9 shrink-0 items-center justify-center rounded-full text-secundario transition hover:bg-slate-100 hover:text-tinta focus-visible:outline-2 focus-visible:outline-primario disabled:opacity-40"
                    >
                        <X size={20} />
                    </button>
                </header>

                {solicitud ? (
                    <div className="min-h-0 overflow-y-auto overscroll-contain lg:grid lg:grid-cols-[1.1fr_1fr]">
                        <section
                            aria-label="Fotografía de la incapacidad"
                            className="border-b border-borde bg-[#f3f6fb] p-5 sm:p-6 lg:border-r lg:border-b-0"
                        >
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h3 className="text-[13px] font-semibold">Documento adjunto</h3>
                                {imagen && (
                                    <a
                                        href={imagen}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-primario hover:underline"
                                    >
                                        <ExternalLink size={13} />
                                        Abrir original
                                    </a>
                                )}
                            </div>
                            <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-white p-2 shadow-sm sm:min-h-80 lg:min-h-[390px]">
                                {errorFoto ? (
                                    <div className="max-w-xs p-5 text-center">
                                        <ImageOff
                                            size={30}
                                            className="mx-auto mb-3 text-slate-400"
                                        />
                                        <p
                                            role="alert"
                                            className="text-[13px] leading-6 text-secundario"
                                        >
                                            {errorFoto}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={reintentarFoto}
                                            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-borde bg-white px-3 py-2 text-[12px] font-medium text-tinta hover:bg-slate-50"
                                        >
                                            <RefreshCw size={14} />
                                            Reintentar fotografía
                                        </button>
                                    </div>
                                ) : imagen ? (
                                    <a
                                        href={imagen}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="Ampliar fotografía de la incapacidad"
                                        className="block w-full"
                                    >
                                        <img
                                            src={imagen}
                                            alt="Documento de incapacidad enviado por el empleado"
                                            className="mx-auto max-h-[460px] w-full object-contain"
                                        />
                                    </a>
                                ) : (
                                    <div
                                        role="status"
                                        className="flex flex-col items-center gap-3 p-6 text-[13px] text-secundario"
                                    >
                                        <LoaderCircle
                                            size={26}
                                            className="animate-spin text-primario"
                                        />
                                        Cargando fotografía…
                                    </div>
                                )}
                            </div>
                            <p className="mt-4 flex items-start gap-2 text-[12px] leading-5 text-secundario">
                                <Info size={15} className="mt-0.5 shrink-0" />
                                Este aviso informa a RH. El original de la incapacidad también debe
                                entregarse personalmente.
                            </p>
                        </section>

                        <form
                            id="formulario-incapacidad"
                            className="space-y-5 p-5 sm:p-6"
                            onSubmit={(evento) => {
                                evento.preventDefault()
                                guardar()
                            }}
                        >
                            {error && (
                                <p
                                    role="alert"
                                    className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] text-red-700"
                                >
                                    {error}
                                </p>
                            )}
                            {aviso && (
                                <p
                                    role="status"
                                    className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800"
                                >
                                    {aviso}
                                </p>
                            )}
                            <section aria-label="Datos de la notificación">
                                <h3 className="mb-4 text-[13px] font-semibold">
                                    Datos de la notificación
                                </h3>
                                <dl className="grid grid-cols-1 gap-4 rounded-xl border border-borde bg-slate-50/70 p-4 sm:grid-cols-2">
                                    <div>
                                        <dt className="text-[11px] text-secundario">
                                            Número de empleado
                                        </dt>
                                        <dd className="mt-1.5 break-words text-sm font-semibold">
                                            {solicitud.numeroEmpleado}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="flex items-center gap-1.5 text-[11px] text-secundario">
                                            <CalendarDays size={12} />
                                            Fecha de recepción
                                        </dt>
                                        <dd className="mt-1.5 text-[12px] leading-5 font-medium">
                                            {fecha(solicitud.creadaEn)}
                                        </dd>
                                    </div>
                                </dl>
                            </section>
                            {esAdmin && configuracion ? (
                                <label className="block text-[12px] font-medium">
                                    <span className="mb-2 flex items-center gap-2">
                                        <UserRound size={14} className="text-secundario" />
                                        Responsable de recepción
                                    </span>
                                    <select
                                        disabled={ocupado}
                                        className="w-full rounded-xl border border-borde bg-white px-3 py-2.5 text-[13px] outline-none focus:border-primario focus:ring-2 focus:ring-blue-50 disabled:opacity-60"
                                        value={solicitud.responsableId}
                                        onChange={(evento) =>
                                            cambiarSolicitud({
                                                ...solicitud,
                                                responsableId: evento.target.value,
                                            })
                                        }
                                    >
                                        {!configuracion.usuarios.some(
                                            (usuario) => usuario.id === solicitud.responsableId,
                                        ) && (
                                            <option value={solicitud.responsableId}>
                                                {solicitud.responsable || 'Usuario inactivo'}
                                            </option>
                                        )}
                                        {configuracion.usuarios.map((usuario) => (
                                            <option key={usuario.id} value={usuario.id}>
                                                {usuario.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            ) : (
                                <div>
                                    <p className="text-[11px] text-secundario">
                                        Responsable de recepción
                                    </p>
                                    <p className="mt-1 text-[13px] font-medium">
                                        {solicitud.responsable || 'Sin nombre disponible'}
                                    </p>
                                </div>
                            )}
                            <div>
                                <label
                                    htmlFor="notas-incapacidad"
                                    className="mb-2 flex items-center gap-2 text-[12px] font-medium"
                                >
                                    <NotebookPen size={14} className="text-secundario" />
                                    Notas internas
                                </label>
                                <textarea
                                    id="notas-incapacidad"
                                    disabled={ocupado}
                                    maxLength={2000}
                                    rows={4}
                                    placeholder="Agrega contexto para el equipo de Recursos Humanos…"
                                    value={solicitud.notas}
                                    onChange={(evento) =>
                                        cambiarSolicitud({
                                            ...solicitud,
                                            notas: evento.target.value,
                                        })
                                    }
                                    className="block min-h-28 w-full resize-y rounded-xl border border-borde bg-white p-3 text-[13px] leading-6 outline-none focus:border-primario focus:ring-2 focus:ring-blue-50 disabled:opacity-60"
                                />
                                <div className="mt-2 flex items-start justify-between gap-3 text-[11px] text-secundario">
                                    <p>Las notas son internas y no se envían al empleado.</p>
                                    <span className="shrink-0 tabular-nums">
                                        {solicitud.notas.length}/2000
                                    </span>
                                </div>
                            </div>
                            <details className="group border-t border-borde pt-4">
                                <summary className="flex cursor-pointer list-none items-center gap-2 text-[12px] font-medium text-secundario hover:text-tinta">
                                    <History size={14} />
                                    Historial del registro
                                    <span className="ml-auto text-[11px]">
                                        {solicitud.historial.length}{' '}
                                        {solicitud.historial.length === 1 ? 'evento' : 'eventos'}
                                    </span>
                                </summary>
                                <ol className="mt-4 space-y-4 border-l border-blue-100 pl-4">
                                    {solicitud.historial.map((evento, indice) => (
                                        <li key={indice} className="relative text-[12px]">
                                            <span className="absolute -left-[21px] top-1 size-2 rounded-full bg-blue-200" />
                                            <p className="font-medium text-tinta">
                                                {evento.accion === 'recibida'
                                                    ? 'Notificación recibida'
                                                    : 'Registro actualizado'}
                                            </p>
                                            <p className="mt-1 text-[11px] text-secundario">
                                                {fecha(evento.fecha)}
                                            </p>
                                        </li>
                                    ))}
                                </ol>
                            </details>
                        </form>
                    </div>
                ) : (
                    <div className="flex min-h-72 items-center justify-center p-8">
                        {error ? (
                            <div className="max-w-sm text-center">
                                <p role="alert" className="text-[13px] leading-6 text-red-700">
                                    {error}
                                </p>
                                <button
                                    type="button"
                                    onClick={reintentarDetalle}
                                    className="mt-4 inline-flex items-center gap-2 rounded-lg border border-borde px-4 py-2 text-[13px]"
                                >
                                    <RefreshCw size={14} />
                                    Reintentar
                                </button>
                            </div>
                        ) : (
                            <div
                                role="status"
                                className="flex flex-col items-center gap-3 text-[13px] text-secundario"
                            >
                                <LoaderCircle size={26} className="animate-spin text-primario" />
                                Cargando notificación…
                            </div>
                        )}
                    </div>
                )}

                <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-borde bg-white px-5 py-4 sm:px-7">
                    <button
                        type="button"
                        disabled={ocupado}
                        onClick={cerrar}
                        className="rounded-xl border border-borde bg-white px-4 py-2.5 text-[13px] font-medium text-secundario hover:bg-slate-50 disabled:opacity-40"
                    >
                        Cerrar
                    </button>
                    <button
                        type="submit"
                        form="formulario-incapacidad"
                        disabled={ocupado || !solicitud}
                        className="inline-flex items-center gap-2 rounded-xl bg-primario px-4 py-2.5 text-[13px] font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {ocupado ? (
                            <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                            <Save size={16} />
                        )}
                        {ocupado ? 'Guardando…' : 'Guardar cambios'}
                    </button>
                </footer>
            </div>
        </dialog>
    )
}

export default ModalIncapacidad
