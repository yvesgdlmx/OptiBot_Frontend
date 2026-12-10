import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, ShieldCheck, UserRound, UserRoundPlus, X } from 'lucide-react'
import useUsuarios from '../hooks/useUsuarios.jsx'

function FormularioUsuario() {
    const { crearUsuario, cerrarFormulario, guardando, errorFormulario, setErrorFormulario } =
        useUsuarios()
    const [nombre, setNombre] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmacion, setConfirmacion] = useState('')
    const [rol, setRol] = useState('reclutador')
    const [mostrarClave, setMostrarClave] = useState(false)

    const manejarEnvio = async (evento) => {
        evento.preventDefault()
        if (password !== confirmacion) {
            setErrorFormulario('Las contraseñas no coinciden')
            return
        }
        if (new TextEncoder().encode(password).length > 72) {
            setErrorFormulario(
                'La contraseña es demasiado larga. Utiliza una más corta, de al menos 12 caracteres',
            )
            return
        }
        await crearUsuario({ nombre, email, password, rol })
    }

    return (
        <section
            aria-labelledby="titulo-nuevo-usuario"
            className="min-h-full w-full bg-white text-tinta"
        >
            <div className="flex items-start justify-between gap-4 border-b border-borde px-6 py-5 sm:px-8">
                <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-suave text-primario">
                        <UserRoundPlus size={22} strokeWidth={1.6} />
                    </span>
                    <div>
                        <h2
                            id="titulo-nuevo-usuario"
                            className="text-lg font-semibold tracking-tight"
                        >
                            Crear usuario
                        </h2>
                        <p className="mt-0.5 text-[13px] text-secundario">
                            Dale la bienvenida a tu equipo.
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={cerrarFormulario}
                    disabled={guardando}
                    aria-label="Cerrar formulario"
                    className="rounded-lg p-2 text-secundario hover:bg-slate-50 disabled:opacity-40"
                >
                    <X size={18} />
                </button>
            </div>
            <form onSubmit={manejarEnvio} className="space-y-6 px-6 py-7 sm:px-8 xl:px-10">
                <div>
                    <label htmlFor="usuario-nombre" className="mb-2 block text-[13px] font-medium">
                        Nombre completo
                    </label>
                    <input
                        id="usuario-nombre"
                        name="nombre"
                        value={nombre}
                        onChange={(evento) => setNombre(evento.target.value)}
                        required
                        minLength={2}
                        maxLength={120}
                        autoComplete="name"
                        placeholder="Ej. Ana Martínez"
                        disabled={guardando}
                        className="campo h-11"
                    />
                </div>
                <div>
                    <label htmlFor="usuario-email" className="mb-2 block text-[13px] font-medium">
                        Correo electrónico
                    </label>
                    <input
                        id="usuario-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(evento) => setEmail(evento.target.value)}
                        required
                        maxLength={254}
                        autoComplete="off"
                        placeholder="nombre@empresa.com"
                        disabled={guardando}
                        className="campo h-11"
                    />
                    <p className="mt-1.5 text-[12px] text-secundario">
                        Lo utilizará para iniciar sesión.
                    </p>
                </div>
                <fieldset disabled={guardando}>
                    <legend className="mb-2 text-[13px] font-medium">Rol y permisos</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {[
                            {
                                valor: 'reclutador',
                                titulo: 'Reclutador',
                                detalle: 'Consulta y atiende conversaciones.',
                                icono: UserRound,
                            },
                            {
                                valor: 'admin',
                                titulo: 'Administrador',
                                detalle: 'Gestiona usuarios y conversaciones.',
                                icono: ShieldCheck,
                            },
                        ].map(({ valor, titulo, detalle, icono: Icono }) => (
                            <label
                                key={valor}
                                className={`relative cursor-pointer rounded-xl border p-3.5 transition ${rol === valor ? 'border-primario bg-suave' : 'border-borde hover:border-slate-300'}`}
                            >
                                <input
                                    type="radio"
                                    name="rol"
                                    value={valor}
                                    checked={rol === valor}
                                    onChange={() => setRol(valor)}
                                    className="absolute top-4 right-3.5 accent-primario"
                                />
                                <Icono
                                    size={18}
                                    className={rol === valor ? 'text-primario' : 'text-secundario'}
                                />
                                <p className="mt-2 text-[13px] font-semibold">{titulo}</p>
                                <p className="mt-1 text-[12px] leading-5 text-secundario">
                                    {detalle}
                                </p>
                            </label>
                        ))}
                    </div>
                </fieldset>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="usuario-password"
                            className="mb-2 block text-[13px] font-medium"
                        >
                            Contraseña
                        </label>
                        <div className="relative">
                            <input
                                id="usuario-password"
                                name="password"
                                type={mostrarClave ? 'text' : 'password'}
                                value={password}
                                onChange={(evento) => setPassword(evento.target.value)}
                                required
                                minLength={12}
                                maxLength={72}
                                autoComplete="new-password"
                                placeholder="Mínimo 12 caracteres"
                                disabled={guardando}
                                className="campo h-11 pr-11"
                            />
                            <button
                                type="button"
                                onClick={() => setMostrarClave(!mostrarClave)}
                                aria-label={
                                    mostrarClave ? 'Ocultar contraseña' : 'Mostrar contraseña'
                                }
                                aria-pressed={mostrarClave}
                                className="absolute top-0 right-0 flex h-11 w-11 items-center justify-center rounded-r-lg text-secundario"
                            >
                                {mostrarClave ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>
                    <div>
                        <label
                            htmlFor="usuario-confirmacion"
                            className="mb-2 block text-[13px] font-medium"
                        >
                            Confirmar contraseña
                        </label>
                        <input
                            id="usuario-confirmacion"
                            name="confirmacion"
                            type={mostrarClave ? 'text' : 'password'}
                            value={confirmacion}
                            onChange={(evento) => setConfirmacion(evento.target.value)}
                            required
                            minLength={12}
                            maxLength={72}
                            autoComplete="new-password"
                            placeholder="Repite la contraseña"
                            disabled={guardando}
                            className="campo h-11"
                        />
                    </div>
                </div>
                {errorFormulario && (
                    <p
                        role="alert"
                        className="rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-[13px] leading-5 text-red-700"
                    >
                        {errorFormulario}
                    </p>
                )}
                <p className="flex items-start gap-2 rounded-lg bg-[#f7f9fd] p-3 text-[12px] leading-5 text-secundario">
                    <ShieldCheck size={16} className="mt-0.5 shrink-0 text-primario" />
                    El acceso quedará activo al crear el usuario. Comparte sus credenciales
                    directamente con la persona.
                </p>
                <div className="flex items-center justify-end gap-3 border-t border-borde pt-5">
                    <button
                        type="button"
                        onClick={cerrarFormulario}
                        disabled={guardando}
                        className="rounded-lg border border-borde px-4 py-2.5 text-[13px] font-medium hover:bg-slate-50 disabled:opacity-40"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={guardando}
                        className="flex items-center gap-2 rounded-lg bg-primario px-5 py-2.5 text-[13px] font-medium text-white transition hover:bg-profundo disabled:opacity-50"
                    >
                        {guardando ? 'Creando usuario...' : 'Crear usuario'}
                        <ArrowRight size={15} />
                    </button>
                </div>
            </form>
        </section>
    )
}

export default FormularioUsuario
