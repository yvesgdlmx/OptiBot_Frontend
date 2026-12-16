import { ArrowLeft, FileBadge, Moon, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import useConstancias from '../hooks/useConstancias.jsx'

function ConfiguracionConstancias() {
    const { configuracion, establecerConfiguracion, error, aviso, ocupado, guardar } =
        useConstancias()
    return (
        <main className="h-full overflow-y-auto bg-slate-50 p-4 sm:p-8">
            <Link
                to="/panel/usuarios"
                className="mb-5 inline-flex items-center gap-2 text-secundario"
            >
                <ArrowLeft size={16} />
                Volver a Usuarios
            </Link>
            <h1 className="flex items-center gap-2 text-2xl font-semibold">
                <FileBadge />
                Responsables de constancias
            </h1>
            <p className="mt-2 max-w-2xl leading-6 text-secundario">
                El bot captura el número de nómina, nombre completo y tipo de constancia. Al
                confirmar, asigna la conversación a la persona de turno y aparece en su bandeja de
                Mis conversaciones. Los horarios usan la hora de Ciudad de México, todos los días.
            </p>
            {error && (
                <p role="alert" className="my-4 rounded-lg bg-red-50 p-3 text-red-700">
                    {error}
                </p>
            )}
            {aviso && (
                <p role="status" className="my-4 rounded-lg bg-green-50 p-3 text-green-800">
                    {aviso}
                </p>
            )}
            {configuracion ? (
                <form
                    className="mt-6 max-w-3xl space-y-5 rounded-2xl border border-borde bg-white p-5 sm:p-7"
                    onSubmit={(evento) => {
                        evento.preventDefault()
                        guardar()
                    }}
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        {[
                            {
                                campo: 'responsableDiurnoId',
                                nombre: 'Turno diurno',
                                horario: '06:30 a 21:30',
                                Icono: Sun,
                            },
                            {
                                campo: 'responsableNocturnoId',
                                nombre: 'Turno nocturno',
                                horario: '21:31 a 06:29',
                                Icono: Moon,
                            },
                        ].map(({ campo, nombre, horario, Icono }) => {
                            return (
                                <div
                                    key={campo}
                                    className="min-w-0 rounded-xl border border-borde bg-slate-50/70 p-4"
                                >
                                    <div className="mb-4 flex items-center gap-3">
                                        <span className="rounded-xl bg-white p-2 text-primario">
                                            <Icono size={20} />
                                        </span>
                                        <div>
                                            <h2 className="font-semibold">{nombre}</h2>
                                            <p className="text-sm text-secundario">{horario} h</p>
                                        </div>
                                    </div>
                                    <label className="block text-sm font-medium">
                                        Responsable del {nombre.toLowerCase()}
                                        <select
                                            required
                                            disabled={ocupado}
                                            className="mt-2 block w-full min-w-0 rounded-lg border border-borde bg-white p-3"
                                            value={configuracion[campo] || ''}
                                            onChange={(evento) => {
                                                establecerConfiguracion({
                                                    ...configuracion,
                                                    [campo]: evento.target.value,
                                                })
                                            }}
                                        >
                                            <option value="">Selecciona una persona</option>
                                            {configuracion.usuarios.map((usuario) => {
                                                return (
                                                    <option key={usuario.id} value={usuario.id}>
                                                        {usuario.nombre} ·{' '}
                                                        {usuario.rol === 'admin'
                                                            ? 'Administrador'
                                                            : 'Reclutador'}
                                                    </option>
                                                )
                                            })}
                                        </select>
                                    </label>
                                </div>
                            )
                        })}
                    </div>
                    <label className="flex items-center gap-2">
                        <input
                            disabled={ocupado}
                            type="checkbox"
                            checked={configuracion.habilitado}
                            onChange={(evento) =>
                                establecerConfiguracion({
                                    ...configuracion,
                                    habilitado: evento.target.checked,
                                })
                            }
                        />
                        Recibir solicitudes de constancias por WhatsApp
                    </label>
                    <p className="leading-6 text-secundario">
                        Se utiliza el turno de la hora en que el empleado confirma la solicitud. Si
                        comienza en un turno y confirma en el siguiente, se asigna a la persona del
                        nuevo turno. Las conversaciones ya asignadas conservan su responsable.
                    </p>
                    <div className="rounded-xl bg-blue-50 p-4 leading-6 text-blue-900">
                        <strong>Entrega presencial</strong>
                        <p>
                            La constancia se entrega al interesado en recepción de la empresa. El
                            bot confirma la solicitud; no genera ni envía un documento por WhatsApp.
                        </p>
                    </div>
                    <button
                        disabled={ocupado}
                        className="rounded-lg bg-primario px-5 py-3 text-white disabled:opacity-50"
                    >
                        {ocupado ? 'Guardando…' : 'Guardar configuración'}
                    </button>
                </form>
            ) : (
                !error && (
                    <p role="status" className="mt-6">
                        Cargando configuración…
                    </p>
                )
            )}
        </main>
    )
}

export default ConfiguracionConstancias
