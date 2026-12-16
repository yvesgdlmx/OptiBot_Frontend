import {
    ArrowLeft,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    FileHeart,
    Inbox,
    Info,
    RefreshCw,
    Settings2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Avatar from './Avatar.jsx'

const fecha = (valor) =>
    new Date(valor).toLocaleDateString('es-MX', {
        timeZone: 'America/Mexico_City',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
const hora = (valor) =>
    new Date(valor).toLocaleTimeString('es-MX', {
        timeZone: 'America/Mexico_City',
        hour: '2-digit',
        minute: '2-digit',
    })

function BandejaIncapacidades({
    esAdmin,
    acceso,
    lista,
    pagina,
    error,
    aviso,
    configuracion,
    ocupado,
    verConfiguracion,
    cambiarConfiguracion,
    alternarConfiguracion,
    guardarConfiguracion,
    actualizar,
    cambiarPagina,
    abrir,
}) {
    const total = lista?.total ?? acceso.total ?? 0
    return (
        <main className="h-full overflow-y-auto bg-[#f7f9fc] px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
            <div className="mx-auto max-w-[1440px]">
                <Link
                    to="/panel"
                    className="mb-6 inline-flex items-center gap-2 text-[12px] text-secundario transition hover:text-primario"
                >
                    <ArrowLeft size={14} />
                    Volver al inicio
                </Link>
                <header className="mb-7 flex flex-wrap items-end justify-between gap-5">
                    <div className="flex items-start gap-3.5">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-white text-primario shadow-sm">
                            <FileHeart size={25} strokeWidth={1.6} />
                        </div>
                        <div>
                            <p className="mb-1 text-[10px] font-semibold tracking-[0.17em] text-secundario uppercase">
                                Recursos Humanos
                            </p>
                            <h1
                                tabIndex={-1}
                                className="text-[26px] leading-tight font-semibold tracking-tight text-tinta sm:text-[30px]"
                            >
                                Incapacidades
                            </h1>
                            <p className="mt-2 max-w-xl text-[13px] leading-6 text-secundario">
                                Consulta los avisos del personal y sus documentos en un solo lugar.
                            </p>
                        </div>
                    </div>
                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <button
                            type="button"
                            onClick={actualizar}
                            aria-label="Actualizar incapacidades"
                            title="Actualizar"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-borde bg-white text-secundario shadow-sm transition hover:border-blue-200 hover:text-primario focus-visible:outline-2 focus-visible:outline-primario"
                        >
                            <RefreshCw size={16} />
                        </button>
                        {esAdmin && (
                            <button
                                type="button"
                                onClick={alternarConfiguracion}
                                aria-expanded={verConfiguracion}
                                className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-[12px] font-medium shadow-sm transition ${verConfiguracion ? 'border-blue-200 bg-blue-50 text-primario' : 'border-borde bg-white text-tinta hover:border-blue-200 hover:text-primario'}`}
                            >
                                <Settings2 size={15} />
                                Responsable y recepción
                            </button>
                        )}
                    </div>
                </header>

                {error && (
                    <p
                        role="alert"
                        className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] text-red-700"
                    >
                        {error}
                    </p>
                )}
                {aviso && (
                    <p
                        role="status"
                        className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800"
                    >
                        {aviso}
                    </p>
                )}

                {esAdmin && verConfiguracion && configuracion && (
                    <form
                        className="mb-6 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6"
                        onSubmit={(evento) => {
                            evento.preventDefault()
                            guardarConfiguracion()
                        }}
                    >
                        <div className="mb-5">
                            <h2 className="text-sm font-semibold">
                                Responsable de las notificaciones
                            </h2>
                            <p className="mt-1.5 max-w-2xl text-[12px] leading-6 text-secundario">
                                Elige quién recibe los nuevos avisos. Las notificaciones anteriores
                                conservan su responsable.
                            </p>
                        </div>
                        <div className="grid items-end gap-5 lg:grid-cols-[1fr_1fr_auto]">
                            <label className="block text-[12px] font-medium">
                                Usuario responsable
                                <select
                                    required
                                    disabled={ocupado}
                                    className="mt-2 block w-full rounded-xl border border-borde bg-white px-3 py-2.5 text-[13px] outline-none focus:border-primario focus:ring-2 focus:ring-blue-50 disabled:opacity-60"
                                    value={configuracion.responsableId}
                                    onChange={(evento) =>
                                        cambiarConfiguracion({
                                            ...configuracion,
                                            responsableId: evento.target.value,
                                        })
                                    }
                                >
                                    <option value="">Selecciona un usuario</option>
                                    {configuracion.usuarios.map((usuario) => (
                                        <option key={usuario.id} value={usuario.id}>
                                            {usuario.nombre}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="flex min-h-10 cursor-pointer items-center gap-3 text-[12px]">
                                <input
                                    disabled={ocupado}
                                    type="checkbox"
                                    role="switch"
                                    className="peer sr-only"
                                    checked={configuracion.habilitado}
                                    onChange={(evento) =>
                                        cambiarConfiguracion({
                                            ...configuracion,
                                            habilitado: evento.target.checked,
                                        })
                                    }
                                />
                                <span
                                    aria-hidden="true"
                                    className="relative h-6 w-11 shrink-0 rounded-full bg-slate-200 transition after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-primario peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-300 peer-focus-visible:ring-offset-2 peer-disabled:opacity-50"
                                />
                                <span>Recibir incapacidades por WhatsApp</span>
                            </label>
                            <button
                                disabled={ocupado}
                                className="min-h-10 rounded-xl bg-primario px-4 py-2.5 text-[12px] font-medium whitespace-nowrap text-white transition hover:bg-blue-700 disabled:opacity-50"
                            >
                                Guardar configuración
                            </button>
                        </div>
                        {!configuracion.almacenamientoDisponible && (
                            <p className="mt-4 flex items-start gap-2 text-[12px] leading-5 text-secundario">
                                <Info size={14} className="mt-0.5 shrink-0" />
                                Falta configurar el almacenamiento de documentos para habilitar la
                                recepción.
                            </p>
                        )}
                    </form>
                )}

                <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-100/80 bg-blue-50/60 px-4 py-3.5">
                    <Info size={17} className="mt-0.5 shrink-0 text-blue-500" />
                    <p className="text-[12px] leading-6 text-slate-600">
                        Este registro permite informar a RH.{' '}
                        <span className="font-medium text-slate-700">
                            El original de la incapacidad también debe entregarse personalmente.
                        </span>
                    </p>
                </div>

                <section
                    aria-label="Bandeja de incapacidades"
                    className="overflow-hidden rounded-2xl border border-borde bg-white shadow-[0_3px_16px_-12px_rgba(15,23,42,0.22)]"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borde px-5 py-5 sm:px-6">
                        <div className="flex items-center gap-2.5">
                            <h2 className="text-sm font-semibold">Notificaciones recibidas</h2>
                            <span className="rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-primario tabular-nums">
                                {total}
                            </span>
                        </div>
                        <p className="text-[11px] text-secundario">Más recientes primero</p>
                    </div>

                    {!lista && !error ? (
                        <div role="status" className="space-y-5 px-6 py-7">
                            <span className="sr-only">Cargando notificaciones…</span>
                            {[1, 2, 3, 4].map((fila) => (
                                <div key={fila} className="flex animate-pulse items-center gap-4">
                                    <div className="size-10 rounded-full bg-slate-100" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-3 w-40 max-w-full rounded bg-slate-100" />
                                        <div className="h-2.5 w-24 rounded bg-slate-50" />
                                    </div>
                                    <div className="hidden h-3 w-24 rounded bg-slate-100 sm:block" />
                                </div>
                            ))}
                        </div>
                    ) : lista?.solicitudes.length ? (
                        <>
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-left text-[13px]">
                                    <thead className="border-b border-borde bg-slate-50/70 text-[10px] font-medium tracking-[0.06em] text-secundario uppercase">
                                        <tr>
                                            {[
                                                'Colaborador',
                                                'Folio',
                                                'Recibido',
                                                'Responsable',
                                                '',
                                            ].map((titulo, indice) => (
                                                <th
                                                    key={indice}
                                                    scope="col"
                                                    className="px-6 py-3.5 font-medium"
                                                >
                                                    {titulo || (
                                                        <span className="sr-only">Acciones</span>
                                                    )}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {lista.solicitudes.map((fila) => (
                                            <tr
                                                key={fila.id}
                                                className="transition-colors hover:bg-blue-50/30"
                                            >
                                                <td className="px-6 py-5">
                                                    <button
                                                        type="button"
                                                        aria-label={`Ver incapacidad de ${fila.nombre}`}
                                                        onClick={() => abrir(fila.id)}
                                                        className="flex items-center gap-3 text-left outline-offset-4 focus-visible:outline-primario"
                                                    >
                                                        <Avatar
                                                            nombre={fila.nombre}
                                                            identificador={fila.id}
                                                        />
                                                        <span>
                                                            <span className="block max-w-xs break-words text-[13px] font-semibold text-tinta">
                                                                {fila.nombre}
                                                            </span>
                                                            <span className="mt-1 block text-[11px] text-secundario">
                                                                Empleado {fila.numeroEmpleado}
                                                            </span>
                                                        </span>
                                                    </button>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <span
                                                        title={fila.id}
                                                        className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-500"
                                                    >
                                                        {fila.id.slice(0, 8).toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <span className="block text-[12px] text-tinta whitespace-nowrap">
                                                        {fecha(fila.creadaEn)}
                                                    </span>
                                                    <span className="mt-1 block text-[11px] text-secundario">
                                                        {hora(fila.creadaEn)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5 text-[12px] text-secundario">
                                                    {fila.responsable || 'Sin nombre disponible'}
                                                </td>
                                                <td className="px-6 py-5 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => abrir(fila.id)}
                                                        aria-label={`Abrir notificación ${fila.id}`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[12px] font-medium whitespace-nowrap text-primario transition hover:bg-blue-50"
                                                    >
                                                        Ver detalle
                                                        <ArrowUpRight size={14} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="divide-y divide-borde md:hidden">
                                {lista.solicitudes.map((fila) => (
                                    <button
                                        key={fila.id}
                                        type="button"
                                        aria-label={`Ver incapacidad de ${fila.nombre}`}
                                        onClick={() => abrir(fila.id)}
                                        className="block w-full p-5 text-left transition hover:bg-blue-50/30"
                                    >
                                        <div className="flex items-start gap-3">
                                            <Avatar nombre={fila.nombre} identificador={fila.id} />
                                            <div className="min-w-0 flex-1">
                                                <p className="break-words text-[13px] font-semibold">
                                                    {fila.nombre}
                                                </p>
                                                <p className="mt-1 text-[11px] text-secundario">
                                                    Empleado {fila.numeroEmpleado}
                                                </p>
                                            </div>
                                            <ArrowUpRight
                                                size={16}
                                                className="shrink-0 text-primario"
                                            />
                                        </div>
                                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-secundario">
                                            <span>
                                                {fecha(fila.creadaEn)} · {hora(fila.creadaEn)}
                                            </span>
                                            <span className="font-mono">
                                                {fila.id.slice(0, 8).toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-[11px]">
                                            <span className="min-w-0 truncate text-secundario">
                                                {fila.responsable || 'Sin nombre disponible'}
                                            </span>
                                            <span className="shrink-0 font-medium text-primario">
                                                Ver detalle
                                            </span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center px-6 py-16 text-center">
                            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-400">
                                <Inbox size={26} strokeWidth={1.5} />
                            </div>
                            <h3 className="text-sm font-semibold">
                                {error
                                    ? 'La bandeja no está disponible'
                                    : 'Aún no hay notificaciones'}
                            </h3>
                            <p className="mt-2 max-w-sm text-[12px] leading-6 text-secundario">
                                {error
                                    ? 'Puedes actualizar para volver a intentar la consulta.'
                                    : 'Cuando el personal envíe sus datos y fotografía por WhatsApp, sus avisos aparecerán aquí.'}
                            </p>
                        </div>
                    )}

                    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-borde bg-slate-50/40 px-5 py-4 sm:px-6">
                        <span className="text-[11px] text-secundario">
                            Página {pagina}
                            {lista?.solicitudes.length
                                ? ` · ${lista.solicitudes.length} ${lista.solicitudes.length === 1 ? 'notificación' : 'notificaciones'}`
                                : ''}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={pagina === 1 || !lista}
                                onClick={() => cambiarPagina(pagina - 1)}
                                className="inline-flex items-center gap-1 rounded-lg border border-borde bg-white px-3 py-2 text-[11px] font-medium text-secundario transition hover:text-tinta disabled:cursor-not-allowed disabled:opacity-35"
                            >
                                <ChevronLeft size={14} />
                                Anterior
                            </button>
                            <button
                                type="button"
                                disabled={!lista?.hayMas}
                                onClick={() => cambiarPagina(pagina + 1)}
                                className="inline-flex items-center gap-1 rounded-lg border border-borde bg-white px-3 py-2 text-[11px] font-medium text-secundario transition hover:text-tinta disabled:cursor-not-allowed disabled:opacity-35"
                            >
                                Siguiente
                                <ChevronRight size={14} />
                            </button>
                        </div>
                    </footer>
                </section>
            </div>
        </main>
    )
}

export default BandejaIncapacidades
