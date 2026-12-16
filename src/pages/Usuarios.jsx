import { useState } from 'react'
import {
    ArrowLeft,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Mail,
    RefreshCw,
    Search,
    ShieldCheck,
    UserRoundPlus,
    UsersRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import FormularioUsuario from '../components/FormularioUsuario.jsx'
import useAuth from '../hooks/useAuth.jsx'
import useUsuarios from '../hooks/useUsuarios.jsx'
import { formatearFecha } from '../helpers/fechas.js'

function Usuarios() {
    const { auth } = useAuth()
    const {
        usuarios,
        resumen,
        busqueda,
        establecerBusqueda,
        rol,
        establecerRol,
        pagina,
        setPagina,
        total,
        hayMas,
        cargando,
        error,
        formularioActivo,
        abrirFormularioCrear,
        cerrarFormulario,
        guardando,
        aviso,
        actualizar,
    } = useUsuarios()
    const [usuarioId, setUsuarioId] = useState(null)
    const [mostrarDetalle, setMostrarDetalle] = useState(false)
    const seleccionado = usuarios.find((usuario) => usuario.id === usuarioId) || usuarios[0]

    const seleccionarUsuario = (usuario) => {
        if (guardando) {
            return
        }
        cerrarFormulario()
        setUsuarioId(usuario.id)
        setMostrarDetalle(true)
    }

    const nuevoUsuario = () => {
        abrirFormularioCrear()
        setMostrarDetalle(true)
    }

    return (
        <main className="fondo-lateral flex h-full min-h-0 min-w-0 overflow-hidden">
            <section
                aria-label="Usuarios del equipo"
                className={`flex h-full min-h-0 w-full shrink-0 flex-col overflow-hidden border-r border-borde lg:w-[300px] xl:w-[340px] ${mostrarDetalle ? 'hidden lg:flex' : ''}`}
            >
                <header className="flex min-h-[74px] shrink-0 items-center justify-between gap-3 border-b border-borde px-5">
                    <div className="flex items-center gap-2.5">
                        <h1 className="text-base font-semibold">Usuarios del equipo</h1>
                        <span className="rounded-md bg-suave px-2 py-0.5 text-[13px] text-primario">
                            {resumen.total}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={actualizar}
                        disabled={cargando}
                        aria-label="Actualizar usuarios"
                        className="rounded-lg border border-borde p-2 text-secundario hover:bg-suave disabled:opacity-40"
                    >
                        <RefreshCw size={16} />
                    </button>
                </header>
                <div className="space-y-3 border-b border-borde p-4">
                    <Link
                        to="/panel/configuracion-constancias"
                        className="block rounded-lg border border-borde bg-white px-3 py-2 text-[13px] text-primario"
                    >
                        Responsables de constancias
                    </Link>
                    <Link
                        to="/panel/conversaciones"
                        className="block text-[13px] text-primario md:hidden"
                    >
                        Volver a conversaciones
                    </Link>
                    <label className="flex items-center gap-2 rounded-lg border border-borde bg-[#fafbfe] px-3 text-secundario">
                        <Search size={16} className="shrink-0" />
                        <input
                            value={busqueda}
                            onChange={(evento) => establecerBusqueda(evento.target.value)}
                            aria-label="Buscar usuarios"
                            placeholder="Buscar nombre o correo..."
                            className="h-10 w-full min-w-0 bg-transparent text-[13px] outline-none"
                        />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <select
                            aria-label="Filtrar por rol"
                            value={rol}
                            onChange={(evento) => establecerRol(evento.target.value)}
                            className="h-9 w-auto max-w-[165px] rounded-lg border border-borde bg-white px-2 text-[13px] text-secundario outline-none focus:border-primario focus:ring-2 focus:ring-primario/10"
                        >
                            <option value="todos">Todos los roles</option>
                            <option value="admin">Administradores</option>
                            <option value="reclutador">Reclutadores</option>
                            <option value="programador">Programadores</option>
                        </select>
                        <button
                            type="button"
                            onClick={nuevoUsuario}
                            disabled={guardando}
                            aria-label="Crear usuario"
                            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primario px-3 text-[13px] font-medium text-white transition hover:bg-profundo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primario disabled:opacity-50"
                        >
                            <UserRoundPlus size={15} /> Crear
                        </button>
                    </div>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto">
                    {error && (
                        <p
                            role="alert"
                            className="m-4 rounded-lg bg-red-50 p-3 text-[13px] text-red-700"
                        >
                            {error}
                        </p>
                    )}
                    {usuarios.map((usuario) => (
                        <button
                            key={usuario.id}
                            type="button"
                            disabled={guardando}
                            onClick={() => seleccionarUsuario(usuario)}
                            aria-pressed={!formularioActivo && seleccionado?.id === usuario.id}
                            className={`flex w-full items-start gap-3 border-b border-borde px-5 py-5 text-left transition hover:bg-[#f8faff] disabled:opacity-50 ${!formularioActivo && seleccionado?.id === usuario.id ? 'border-l-[3px] border-l-primario bg-suave' : 'border-l-[3px] border-l-transparent'}`}
                        >
                            <Avatar nombre={usuario.nombre} identificador={usuario.id} />
                            <div className="min-w-0 flex-1">
                                <p className="break-words text-sm font-semibold">
                                    {usuario.nombre}
                                </p>
                                <p
                                    className="mt-1 truncate text-[13px] text-secundario"
                                    title={usuario.email}
                                >
                                    {usuario.email}
                                </p>
                                <div className="mt-2 flex items-center justify-between gap-2 text-[12px] text-secundario">
                                    <span>
                                        {usuario.rol === 'admin'
                                            ? 'Administrador'
                                            : usuario.rol === 'programador'
                                              ? 'Programador'
                                              : 'Reclutador'}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <span
                                            className={`size-1.5 rounded-full ${usuario.activo ? 'bg-primario' : 'bg-slate-300'}`}
                                        />
                                        {usuario.activo ? 'Activo' : 'Inactivo'}
                                    </span>
                                </div>
                            </div>
                        </button>
                    ))}
                    {cargando && (
                        <p role="status" className="p-6 text-center text-[13px] text-secundario">
                            Cargando equipo...
                        </p>
                    )}
                    {!cargando && !error && usuarios.length === 0 && (
                        <p className="p-6 text-center text-sm text-secundario">
                            No encontramos usuarios con estos filtros.
                        </p>
                    )}
                </div>
                <footer className="flex items-center justify-between gap-2 border-t border-borde px-4 py-4 text-[13px] text-secundario">
                    <span>
                        {total} usuarios · Pág. {pagina}
                    </span>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            aria-label="Página anterior"
                            disabled={pagina === 1 || cargando}
                            onClick={() => setPagina(pagina - 1)}
                            className="rounded-lg border border-borde p-2 hover:bg-suave disabled:opacity-30"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            type="button"
                            aria-label="Página siguiente"
                            disabled={!hayMas || cargando}
                            onClick={() => setPagina(pagina + 1)}
                            className="rounded-lg border border-borde p-2 hover:bg-suave disabled:opacity-30"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </footer>
            </section>
            <section
                aria-label="Detalle de usuario"
                className={`min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${mostrarDetalle ? 'flex' : 'hidden lg:flex'}`}
            >
                <header className="flex min-h-[74px] shrink-0 items-center gap-3 border-b border-borde px-5 sm:px-8">
                    <button
                        type="button"
                        aria-label="Volver a la lista de usuarios"
                        disabled={guardando}
                        onClick={() => setMostrarDetalle(false)}
                        className="rounded-lg p-2 text-secundario disabled:opacity-40 lg:hidden"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div className="flex size-9 items-center justify-center rounded-lg bg-suave text-primario">
                        <UsersRound size={19} />
                    </div>
                    <div>
                        <h2 className="text-sm font-semibold">
                            {formularioActivo ? 'Nuevo integrante' : 'Información del usuario'}
                        </h2>
                        <p className="mt-0.5 text-[13px] text-secundario">
                            Equipo de reclutamiento · Optimex
                        </p>
                    </div>
                </header>
                {aviso && (
                    <p
                        role="status"
                        className="flex items-center gap-2 border-b border-blue-100 bg-suave px-6 py-4 text-sm text-profundo"
                    >
                        <CheckCircle2 size={18} className="shrink-0" />
                        {aviso}
                    </p>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto">
                    {formularioActivo ? (
                        <FormularioUsuario />
                    ) : seleccionado ? (
                        <div className="min-h-full">
                            <div className="flex flex-wrap items-center gap-5 border-b border-borde px-6 py-8 sm:px-8 xl:px-10">
                                <Avatar
                                    nombre={seleccionado.nombre}
                                    identificador={seleccionado.id}
                                    grande
                                />
                                <div className="min-w-0 flex-1">
                                    <h3 className="break-words text-2xl font-semibold tracking-tight">
                                        {seleccionado.nombre}
                                    </h3>
                                    <p className="mt-2 text-sm text-secundario">
                                        {seleccionado.rol === 'admin'
                                            ? 'Administrador'
                                            : seleccionado.rol === 'programador'
                                              ? 'Programador'
                                              : 'Reclutador'}
                                        {String(seleccionado.id) === String(auth.id)
                                            ? ' · Tu cuenta'
                                            : ''}
                                    </p>
                                </div>
                                <span className="rounded-full bg-suave px-3 py-1.5 text-[13px] font-medium text-primario">
                                    {seleccionado.activo ? 'Acceso activo' : 'Acceso inactivo'}
                                </span>
                            </div>
                            <h4 className="titulo-ficha px-6 py-3 sm:px-8 xl:px-10">
                                Datos del usuario
                            </h4>
                            <dl className="grid gap-7 px-6 py-8 sm:px-8 xl:grid-cols-2 xl:px-10">
                                <div>
                                    <dt className="flex items-center gap-2 text-[13px] text-secundario">
                                        <Mail size={16} />
                                        Correo electrónico
                                    </dt>
                                    <dd className="mt-3 break-all text-sm font-medium">
                                        {seleccionado.email}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-[13px] text-secundario">Fecha de alta</dt>
                                    <dd className="mt-3 text-sm font-medium">
                                        {formatearFecha(seleccionado.creado_en)}
                                    </dd>
                                </div>
                            </dl>
                            <h4 className="titulo-ficha px-6 py-3 sm:px-8 xl:px-10">
                                Rol y permisos
                            </h4>
                            <div className="flex items-start gap-4 px-6 py-8 sm:px-8 xl:px-10">
                                <span className="rounded-xl bg-suave p-3 text-primario">
                                    <ShieldCheck size={24} strokeWidth={1.6} />
                                </span>
                                <div>
                                    <p className="text-base font-semibold">
                                        {seleccionado.rol === 'admin'
                                            ? 'Administrador'
                                            : seleccionado.rol === 'programador'
                                              ? 'Programador'
                                              : 'Reclutador'}
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-secundario">
                                        {seleccionado.rol === 'admin'
                                            ? 'Administra los accesos del equipo y gestiona las conversaciones de los candidatos.'
                                            : seleccionado.rol === 'programador'
                                              ? 'Revisa autorizaciones de administradores, ejecuta eliminaciones recuperables y restaura conversaciones.'
                                              : 'Consulta las conversaciones y atiende a los candidatos asignados a su cuenta.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex min-h-full flex-col items-center justify-center gap-4 p-8 text-center text-secundario">
                            <UsersRound size={36} strokeWidth={1.3} />
                            <p className="text-sm">
                                Selecciona un usuario o crea un nuevo acceso para tu equipo.
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </main>
    )
}

export default Usuarios
