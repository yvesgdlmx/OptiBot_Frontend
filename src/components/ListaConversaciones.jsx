import { Inbox, Search } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import Avatar from './Avatar.jsx'
import useAuth from '../hooks/useAuth.jsx'
import { formatearHora } from '../helpers/fechas.js'

function ListaConversaciones({
    conversaciones,
    seleccionada,
    busqueda,
    establecerBusqueda,
    pagina,
    setPagina,
    hayMas,
    cargando,
    error,
    actualizar,
}) {
    const { search } = useLocation()
    const { auth, cerrarSesionAuth } = useAuth()
    const salir = async () => {
        try {
            await cerrarSesionAuth()
        } catch {
            window.alert('No se pudo cerrar la sesión. Intenta de nuevo')
        }
    }

    return (
        <section
            aria-label="Lista de conversaciones"
            className="flex h-full min-h-0 flex-col border-r border-borde"
        >
            <div className="flex h-[74px] shrink-0 items-center justify-between border-b border-borde px-5">
                <div>
                    <h2 className="text-sm font-semibold">Conversaciones</h2>
                    <p className="mt-1 text-[13px] text-secundario">Optimex · Reclutamiento</p>
                </div>
                <Inbox size={17} className="text-secundario" />
            </div>
            <div className="border-b border-borde p-3 md:hidden">
                <label className="flex items-center gap-2 rounded-lg border border-borde px-3 py-2">
                    <Search size={15} />
                    <input
                        aria-label="Buscar conversaciones"
                        value={busqueda}
                        onChange={(evento) => establecerBusqueda(evento.target.value)}
                        placeholder="Buscar..."
                        className="min-w-0 w-full outline-none"
                    />
                </label>
                <div className="mt-3 flex flex-wrap gap-3 text-[13px] text-primario">
                    {auth.rol === 'admin' && <Link to="/panel/conversaciones">Todas</Link>}
                    <Link to="/panel/conversaciones?estado=sin_asignar">Sin asignar</Link>
                    <Link to="/panel/conversaciones?estado=mia">Mías</Link>
                    <Link to="/panel/conversaciones?estado=bot">Bot</Link>
                    <Link to="/panel/conversaciones?estado=resuelta">
                        {auth.rol === 'admin' ? 'Resueltas' : 'Resueltas por mí'}
                    </Link>
                    <Link to="/panel/indicadores">Indicadores</Link>
                    {auth.rol === 'admin' && <Link to="/panel/usuarios">Usuarios</Link>}
                    {auth.rol === 'admin' && <Link to="/panel/flujo-bot">Flujo del bot</Link>}
                    {['admin', 'programador'].includes(auth.rol) && (
                        <Link to="/panel/eliminaciones">Eliminaciones</Link>
                    )}
                    <button type="button" onClick={salir}>
                        Salir
                    </button>
                </div>
            </div>
            {error && (
                <p role="alert" className="bg-red-50 p-3 text-[13px] text-red-700">
                    {error}
                    <button type="button" onClick={actualizar} className="ml-2 underline">
                        Reintentar
                    </button>
                </p>
            )}
            <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
                {cargando && (
                    <p role="status" className="p-4 text-[13px] text-secundario">
                        Cargando conversaciones...
                    </p>
                )}
                {conversaciones.map((conversacion) => (
                    <Link
                        key={conversacion.id}
                        to={`/panel/conversaciones/${conversacion.id}${search}`}
                        aria-current={seleccionada === conversacion.id ? 'page' : undefined}
                        className={`mb-1 flex gap-3 rounded-xl px-3 py-4 transition-colors ${seleccionada === conversacion.id ? 'bg-suave' : conversacion.sinLeer > 0 ? 'bg-[#f5f8ff] hover:bg-suave' : 'hover:bg-[#f5f8fd]'}`}
                    >
                        <Avatar nombre={conversacion.nombre} identificador={conversacion.id} />
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                                <p
                                    className={`flex min-w-0 items-center gap-1.5 text-[13px] ${conversacion.sinLeer > 0 ? 'font-bold text-tinta' : 'font-medium text-secundario'}`}
                                >
                                    {conversacion.sinLeer > 0 && (
                                        <span
                                            aria-hidden="true"
                                            className="size-1.5 shrink-0 rounded-full bg-primario"
                                        />
                                    )}
                                    <span className="truncate">{conversacion.nombre}</span>
                                </p>
                                <span
                                    className={`shrink-0 text-[12px] ${conversacion.sinLeer > 0 ? 'font-semibold text-primario' : 'text-secundario'}`}
                                >
                                    {formatearHora(conversacion.actualizadaEn)}
                                </span>
                            </div>
                            <div className="mt-1 flex items-center gap-2">
                                <p
                                    className={`min-w-0 flex-1 truncate text-[13px] ${conversacion.sinLeer > 0 ? 'font-semibold text-tinta' : 'text-secundario'}`}
                                >
                                    {conversacion.mensajes.at(-1)?.texto}
                                </p>
                                {conversacion.sinLeer > 0 && (
                                    <span
                                        aria-label={`${conversacion.sinLeer} mensajes sin leer`}
                                        className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primario px-1.5 text-[12px] font-semibold text-white"
                                    >
                                        {conversacion.sinLeer > 99 ? '99+' : conversacion.sinLeer}
                                    </span>
                                )}
                            </div>
                            <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                                <span className="text-[12px] text-secundario">
                                    {conversacion.vacante}
                                </span>
                                <span className="text-[12px] text-primario">
                                    {conversacion.estado === 'mia'
                                        ? 'Tu chat'
                                        : conversacion.estado === 'bot'
                                          ? 'Bot'
                                          : conversacion.estado === 'resuelta'
                                            ? 'Resuelta'
                                            : conversacion.responsable || 'Sin asignar'}
                                </span>
                            </div>
                        </div>
                    </Link>
                ))}
                {!cargando && !error && conversaciones.length === 0 && (
                    <p
                        role="status"
                        className="px-4 py-12 text-center text-[13px] leading-6 text-secundario"
                    >
                        No hay conversaciones en esta sección.
                    </p>
                )}
            </div>
            <div className="flex items-center justify-between border-t border-borde px-4 py-3 text-[13px] text-secundario">
                <button
                    type="button"
                    disabled={pagina === 1}
                    onClick={() => setPagina(pagina - 1)}
                    className="disabled:opacity-30"
                >
                    Anterior
                </button>
                <span>Página {pagina}</span>
                <button
                    type="button"
                    disabled={!hayMas}
                    onClick={() => setPagina(pagina + 1)}
                    className="disabled:opacity-30"
                >
                    Siguiente
                </button>
            </div>
        </section>
    )
}

export default ListaConversaciones
