import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import clienteAxios from '../config/clienteAxios.jsx'
import useAuth from '../hooks/useAuth.jsx'
import { obtenerRutaInicio } from '../helpers/permisos.js'
import FondoOndas from '../components/FondoOndas.jsx'
import Marca from '../components/Marca.jsx'

function IniciarSesion() {
    const [mostrarClave, establecerMostrarClave] = useState(false)
    const [aviso, establecerAviso] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [enviando, setEnviando] = useState(false)
    const { setAuth } = useAuth()
    const navegar = useNavigate()

    const manejarEnvio = async (evento) => {
        evento.preventDefault()
        if (enviando) {
            return
        }
        setEnviando(true)
        establecerAviso('')
        try {
            const { data } = await clienteAxios.post('/usuarios/login', { email, password })
            localStorage.setItem('token', data.token)
            setAuth(data.usuario)
            setPassword('')
            navegar(obtenerRutaInicio(data.usuario.rol), { replace: true })
        } catch (error) {
            establecerAviso(error.response?.data?.msg || 'No se pudo conectar con el servidor')
        } finally {
            setEnviando(false)
        }
    }

    return (
        <main className="acceso relative isolate flex min-h-dvh flex-col bg-[#f5f8fd]">
            <FondoOndas />

            <header className="acceso-encabezado relative z-10 flex items-center justify-between gap-4 px-6 py-6 sm:px-12 sm:py-8">
                <Link to="/login" aria-label="Optimex, inicio">
                    <Marca />
                </Link>
                <span className="hidden text-[13px] tracking-wide text-[#64748b] sm:block">
                    Plataforma de reclutamiento
                </span>
            </header>

            <section
                aria-labelledby="titulo-acceso"
                className="acceso-contenido relative z-10 flex flex-1 items-center justify-center px-5 pt-6 pb-14 sm:pt-8 sm:pb-20"
            >
                <div className="acceso-tarjeta w-full max-w-[440px] rounded-2xl border border-white bg-white px-7 py-9 shadow-[0_20px_80px_-24px_#17336533,0_2px_8px_#17336505] sm:px-10 sm:py-10">
                    <div className="acceso-etiqueta mb-7 flex items-center gap-2">
                        <span className="size-1.5 rounded-full bg-primario" />
                        <p className="text-[13px] font-semibold tracking-[0.18em] text-[#526b91] uppercase">
                            Acceso al equipo
                        </p>
                    </div>
                    <h1
                        id="titulo-acceso"
                        className="text-[30px] leading-tight font-semibold tracking-[-1px] text-[#1e355c]"
                    >
                        Inicia sesión
                    </h1>
                    <p className="acceso-descripcion mt-2.5 text-[13px] leading-6 text-[#6d7f99]">
                        Bienvenido a Optimex. Ingresa tus datos para acceder a tu espacio de
                        trabajo.
                    </p>

                    <form onSubmit={manejarEnvio} className="acceso-formulario mt-8 space-y-5">
                        <div>
                            <label
                                htmlFor="correo"
                                className="mb-2 block text-[13px] font-medium text-[#354863]"
                            >
                                Correo electrónico
                            </label>
                            <input
                                id="correo"
                                name="correo"
                                type="email"
                                value={email}
                                onChange={(evento) => setEmail(evento.target.value)}
                                maxLength={254}
                                autoComplete="username"
                                required
                                placeholder="nombre@empresa.com"
                                className="campo h-12 border-[#dfe7f2] bg-[#fcfdff] text-[13px]"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="clave"
                                className="mb-2 block text-[13px] font-medium text-[#354863]"
                            >
                                Contraseña
                            </label>
                            <div className="relative">
                                <input
                                    id="clave"
                                    name="clave"
                                    type={mostrarClave ? 'text' : 'password'}
                                    value={password}
                                    onChange={(evento) => setPassword(evento.target.value)}
                                    maxLength={256}
                                    autoComplete="current-password"
                                    required
                                    placeholder="Ingresa tu contraseña"
                                    className="campo h-12 border-[#dfe7f2] bg-[#fcfdff] pr-12 text-[13px]"
                                />
                                <button
                                    type="button"
                                    aria-label={
                                        mostrarClave ? 'Ocultar contraseña' : 'Mostrar contraseña'
                                    }
                                    aria-pressed={mostrarClave}
                                    onClick={() => establecerMostrarClave(!mostrarClave)}
                                    className="absolute top-0 right-0 flex h-12 w-12 items-center justify-center rounded-r-lg text-[#8190a8] transition hover:text-profundo"
                                >
                                    {mostrarClave ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={enviando}
                            className="flex h-12 w-full items-center justify-center gap-3 rounded-lg bg-profundo text-[13px] font-medium text-white shadow-[0_4px_10px_#1e3a8a15] transition hover:bg-[#172e70] active:translate-y-px"
                        >
                            {enviando ? 'Ingresando...' : 'Iniciar sesión'}
                            <ArrowRight size={16} strokeWidth={1.7} />
                        </button>
                        {aviso && (
                            <p
                                role="status"
                                className="rounded-lg bg-suave p-3 text-[13px] leading-5 text-profundo"
                            >
                                {aviso}
                            </p>
                        )}
                    </form>

                    <p className="acceso-ayuda mt-5 text-center text-[13px] leading-5 text-[#6d7d95]">
                        ¿Necesitas acceso? Contacta a tu administrador.
                    </p>
                    <div className="acceso-previa mt-7 border-t border-[#edf1f7] pt-5 text-center">
                        <span className="inline-flex items-center gap-2 text-[13px] font-medium text-profundo">
                            <ShieldCheck size={14} />
                            Acceso exclusivo para el equipo de Optimex
                        </span>
                    </div>
                </div>
            </section>

            <footer className="acceso-pie relative z-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-6 pb-5 text-center text-[13px] text-white/80 sm:pb-6">
                <span>Optimex SA de CV</span>
                <Link
                    to="/aviso-privacidad"
                    className="underline underline-offset-4 hover:text-white"
                >
                    Aviso de privacidad
                </Link>
                <span className="flex items-center gap-1.5">
                    <ShieldCheck size={13} strokeWidth={1.5} />
                    Plataforma interna de reclutamiento
                </span>
            </footer>
        </main>
    )
}

export default IniciarSesion
