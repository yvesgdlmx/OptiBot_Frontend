import {
    CheckCheck,
    Inbox,
    LogOut,
    MessageCircle,
    Search,
    UserRound,
    UsersRound,
    ShieldCheck,
    BarChart3,
    FileSpreadsheet,
    Workflow,
    FileHeart,
} from 'lucide-react'
import { Link, NavLink, Outlet, useMatch } from 'react-router-dom'
import Marca from '../components/Marca.jsx'
import Avatar from '../components/Avatar.jsx'
import useAuth from '../hooks/useAuth.jsx'
import useConversaciones from '../hooks/useConversaciones.jsx'
import { obtenerRutaInicio, puedeAccederConversaciones } from '../helpers/permisos.js'
import useIncapacidades from '../hooks/useIncapacidades.jsx'

const filtros = [
    { id: 'sin_asignar', nombre: 'Sin asignar', icono: Inbox },
    { id: 'mia', nombre: 'Mis conversaciones', icono: UserRound },
    { id: 'bot', nombre: 'Atendidas por el bot', icono: MessageCircle },
    { id: 'resuelta', nombre: 'Resueltas', icono: CheckCheck },
]

function PanelLayout() {
    const { auth, cerrarSesionAuth } = useAuth()
    const { acceso } = useIncapacidades()
    const puedeVerConversaciones = puedeAccederConversaciones(auth.rol)
    const esUsuarios = Boolean(useMatch('/panel/usuarios'))
    const esEliminaciones = Boolean(useMatch('/panel/eliminaciones'))
    const esIndicadores = Boolean(useMatch('/panel/indicadores/*'))
    const esFlujo = Boolean(useMatch('/panel/flujo-bot/*'))
    const esIncapacidades = Boolean(useMatch('/panel/incapacidades/*'))
    const esConstancias = Boolean(useMatch('/panel/configuracion-constancias'))
    const esAdministracion =
        esUsuarios ||
        esEliminaciones ||
        esIndicadores ||
        esFlujo ||
        esIncapacidades ||
        esConstancias
    const { busqueda, establecerBusqueda, filtro, conteos } = useConversaciones()
    const salir = async () => {
        try {
            await cerrarSesionAuth()
        } catch {
            window.alert('No se pudo cerrar la sesion. Intenta de nuevo')
        }
    }

    return (
        <div className="fondo-lateral fixed inset-0 flex h-dvh min-h-0 w-full overflow-hidden text-[13px] max-sm:flex-col">
            <nav
                aria-label="Navegación principal"
                className="fondo-lateral flex h-full min-h-0 w-[62px] shrink-0 flex-col items-center overflow-y-auto overscroll-contain border-r border-borde py-5 max-sm:hidden"
            >
                <Link to={obtenerRutaInicio(auth.rol)} aria-label="Optimex, inicio">
                    <Marca compacta />
                </Link>
                <div className="mt-9 flex flex-col gap-2">
                    {acceso.permitido && (
                        <NavLink
                            to="/panel/incapacidades"
                            aria-label={`Incapacidades, ${acceso.total} notificaciones`}
                            title="Incapacidades"
                            className={({ isActive }) =>
                                `relative flex size-9 items-center justify-center rounded-lg ${isActive ? 'bg-white text-primario shadow-sm' : 'text-secundario hover:bg-white/70'}`
                            }
                        >
                            <FileHeart size={19} />
                            {acceso.total > 0 && (
                                <span className="absolute -top-1 -right-1 rounded-full bg-primario px-1 text-[10px] text-white">
                                    {acceso.total}
                                </span>
                            )}
                        </NavLink>
                    )}
                    {auth.rol === 'admin' && (
                        <NavLink
                            to="/panel/flujo-bot"
                            aria-label="Flujo del bot"
                            title="Flujo del bot"
                            className={({ isActive }) =>
                                `flex size-9 items-center justify-center rounded-lg ${isActive ? 'bg-white text-primario shadow-sm' : 'text-secundario hover:bg-white/70'}`
                            }
                        >
                            <Workflow size={19} />
                        </NavLink>
                    )}
                    {puedeVerConversaciones && (
                        <NavLink
                            to="/panel/indicadores"
                            aria-label="Indicadores"
                            title="Indicadores"
                            className={({ isActive }) =>
                                `flex size-9 items-center justify-center rounded-lg ${isActive ? 'bg-white text-primario shadow-sm' : 'text-secundario hover:bg-white/70'}`
                            }
                        >
                            <BarChart3 size={19} />
                        </NavLink>
                    )}
                    {puedeVerConversaciones && (
                        <NavLink
                            to="/panel/conversaciones"
                            aria-label="Conversaciones"
                            title="Conversaciones"
                            className={({ isActive }) =>
                                `flex size-9 items-center justify-center rounded-lg ${isActive ? 'bg-white text-primario shadow-sm' : 'text-secundario hover:bg-white/70'}`
                            }
                        >
                            <Inbox size={19} />
                        </NavLink>
                    )}
                    {auth.rol === 'admin' && (
                        <NavLink
                            to="/panel/usuarios"
                            aria-label="Usuarios"
                            title="Usuarios"
                            className={({ isActive }) =>
                                `flex size-9 items-center justify-center rounded-lg ${isActive ? 'bg-white text-primario shadow-sm' : 'text-secundario hover:bg-white/70'}`
                            }
                        >
                            <UsersRound size={19} />
                        </NavLink>
                    )}
                    {['admin', 'programador'].includes(auth.rol) && (
                        <NavLink
                            to="/panel/eliminaciones"
                            aria-label="Eliminaciones"
                            title="Eliminaciones"
                            className={({ isActive }) =>
                                `flex size-9 items-center justify-center rounded-lg ${isActive ? 'bg-white text-primario shadow-sm' : 'text-secundario hover:bg-white/70'}`
                            }
                        >
                            <ShieldCheck size={19} />
                        </NavLink>
                    )}
                </div>
                <div className="mt-auto flex flex-col items-center gap-5">
                    <span className="h-12 w-px bg-borde" />
                    <button
                        type="button"
                        onClick={salir}
                        title="Cerrar sesion"
                        aria-label="Cerrar sesion"
                        className="text-secundario hover:text-primario"
                    >
                        <LogOut size={18} />
                    </button>
                    <Avatar nombre={auth.nombre} color="violeta" />
                </div>
            </nav>

            {(!esAdministracion || esIndicadores) && puedeVerConversaciones && (
                <aside
                    aria-label="Opciones de la sección"
                    className="fondo-lateral barra-lateral hidden h-full min-h-0 w-[260px] shrink-0 flex-col overflow-hidden border-r border-borde md:flex"
                >
                    <div className="flex h-[74px] shrink-0 items-center px-5">
                        <h1 className="text-base font-semibold tracking-tight">
                            {esIndicadores ? 'Análisis y reportes' : 'Bandeja de entrada'}
                        </h1>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto px-4">
                        {esIndicadores && (
                            <nav aria-label="Indicadores y reportes">
                                <p className="mt-7 mb-3 px-2 text-[13px] font-semibold tracking-wider text-secundario uppercase">
                                    Reportes
                                </p>
                                <NavLink
                                    to="/panel/indicadores"
                                    end
                                    className={({ isActive }) =>
                                        `enlace-lateral ${isActive ? 'enlace-activo' : ''}`
                                    }
                                >
                                    <BarChart3 size={16} className="shrink-0" />
                                    <span className="min-w-0 flex-1">Indicadores</span>
                                </NavLink>
                                <NavLink
                                    to="/panel/indicadores/reporte-atencion"
                                    className={({ isActive }) =>
                                        `enlace-lateral ${isActive ? 'enlace-activo' : ''}`
                                    }
                                >
                                    <FileSpreadsheet size={16} className="shrink-0" />
                                    <span className="min-w-0 flex-1">Reporte de atención</span>
                                </NavLink>
                            </nav>
                        )}
                        {!esAdministracion && puedeVerConversaciones && (
                            <>
                                <label className="flex items-center gap-2 rounded-lg border border-blue-100/80 bg-white/80 px-2.5 py-2 text-secundario">
                                    <Search size={14} />
                                    <input
                                        aria-label="Buscar conversaciones"
                                        value={busqueda}
                                        onChange={(evento) =>
                                            establecerBusqueda(evento.target.value)
                                        }
                                        placeholder="Buscar conversación..."
                                        className="min-w-0 w-full bg-transparent text-[13px] text-tinta outline-none placeholder:text-secundario"
                                    />
                                </label>
                                <p className="mt-7 mb-3 px-2 text-[13px] font-semibold tracking-wider text-secundario uppercase">
                                    Conversaciones
                                </p>
                                {auth.rol === 'admin' && (
                                    <NavLink
                                        to="/panel/conversaciones"
                                        className={`enlace-lateral ${filtro === 'todas' ? 'enlace-activo' : ''}`}
                                    >
                                        <MessageCircle size={16} className="shrink-0" />
                                        <span className="min-w-0 flex-1">Todas</span>
                                        <span className="ml-auto shrink-0 text-[13px] tabular-nums">
                                            {conteos.todas || 0}
                                        </span>
                                    </NavLink>
                                )}
                                {filtros.map(({ id, nombre, icono: Icono }) => (
                                    <NavLink
                                        key={id}
                                        to={`/panel/conversaciones?estado=${id}`}
                                        className={`enlace-lateral ${filtro === id ? 'enlace-activo' : ''}`}
                                    >
                                        <Icono size={16} className="shrink-0" />
                                        <span className="min-w-0 flex-1">
                                            {id === 'resuelta' && auth.rol !== 'admin'
                                                ? 'Resueltas por mí'
                                                : nombre}
                                        </span>
                                        <span className="ml-auto shrink-0 text-[13px] tabular-nums">
                                            {conteos[id] || 0}
                                        </span>
                                    </NavLink>
                                ))}
                                <p className="mt-7 mb-3 px-2 text-[13px] font-semibold tracking-wider text-secundario uppercase">
                                    Canal de atención
                                </p>
                                <div className="enlace-lateral text-tinta">
                                    <MessageCircle size={16} className="text-primario" />
                                    WhatsApp
                                    <span className="ml-auto size-1.5 rounded-full bg-primario" />
                                </div>
                            </>
                        )}
                    </div>
                    <div className="shrink-0 border-t border-blue-100/80 bg-white/35 p-4">
                        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
                            <Avatar nombre={auth.nombre} conectado />
                            <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-medium break-words">{auth.nombre}</p>
                                <p className="mt-0.5 text-[13px] text-secundario">
                                    {auth.rol === 'admin' ? 'Administrador' : 'Reclutador'}
                                </p>
                            </div>
                        </div>
                    </div>
                </aside>
            )}

            <nav
                aria-label="Navegación móvil"
                className="flex shrink-0 gap-4 overflow-x-auto border-b border-borde bg-white px-4 py-3 sm:hidden"
            >
                <Link to={obtenerRutaInicio(auth.rol)}>Inicio</Link>
                {puedeVerConversaciones && <Link to="/panel/conversaciones">Conversaciones</Link>}
                {acceso.permitido && (
                    <Link to="/panel/incapacidades">Incapacidades ({acceso.total})</Link>
                )}
            </nav>
            <div className="h-full min-h-0 min-w-0 flex-1 overflow-hidden">
                <Outlet />
            </div>
        </div>
    )
}

export default PanelLayout
