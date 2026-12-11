import { useState } from 'react'
import { BarChart3, CheckCheck, Clock3, Send, RefreshCw, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import TarjetaIndicador from '../components/TarjetaIndicador.jsx'
import ComparacionAtendidas from '../components/ComparacionAtendidas.jsx'
import GraficaActividad from '../components/GraficaActividad.jsx'
import useIndicadores from '../hooks/useIndicadores.jsx'

const numero = (valor) => Number(valor || 0).toLocaleString('es-MX')
const tiempo = (segundos) => {
    if (segundos === null || segundos === undefined) {
        return 'Sin datos'
    }
    if (segundos < 60) {
        return `${Math.round(segundos)} s`
    }
    if (segundos < 3600) {
        return `${Math.round(segundos / 60)} min`
    }
    return `${(segundos / 3600).toLocaleString('es-MX', { maximumFractionDigits: 1 })} h`
}

function Indicadores() {
    const { datos, usuarios, filtros, setFiltros, cargando, error, actualizar } = useIndicadores()
    const [formulario, setFormulario] = useState(filtros)
    const [mesActual] = useState(() => new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 7))
    const mesDelReporte = datos
        ? new Intl.DateTimeFormat('es-MX', {
              month: 'long',
              year: 'numeric',
              timeZone: 'America/Mexico_City',
          }).format(new Date(`${datos.desde}T12:00:00Z`))
        : ''
    const resumen = datos?.resumen
    const maximo = Math.max(0, ...(datos?.equipo || []).map((fila) => fila.atendidas))
    const cambiar = (evento) => {
        setFormulario((anterior) => ({ ...anterior, [evento.target.name]: evento.target.value }))
    }
    const filtrar = (evento) => {
        evento.preventDefault()
        setFiltros({ ...formulario })
    }

    return (
        <main className="fondo-lateral flex h-full min-h-0 flex-col overflow-hidden">
            <header className="flex min-h-[64px] shrink-0 items-center justify-between gap-4 border-b border-borde bg-white px-5 sm:px-6">
                <div className="flex items-center gap-3">
                    <span className="rounded-xl bg-suave p-2.5 text-primario">
                        <BarChart3 size={20} />
                    </span>
                    <div>
                        <h1 className="text-base font-semibold">Indicadores de atención</h1>
                        <p className="mt-0.5 text-[13px] text-secundario">
                            Optimex · Visión del equipo
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={actualizar}
                    disabled={cargando}
                    aria-label="Actualizar indicadores"
                    className="rounded-xl border border-borde bg-white p-2.5 text-secundario hover:bg-suave disabled:opacity-40"
                >
                    <RefreshCw size={17} />
                </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
                <div className="mx-auto max-w-[1500px] space-y-5">
                    <Link
                        to="/panel/conversaciones"
                        className="inline-block text-sm text-primario md:hidden"
                    >
                        Volver a conversaciones
                    </Link>
                    <Link
                        to="/panel/indicadores/reporte-atencion"
                        className="ml-4 inline-block text-sm text-primario md:hidden"
                    >
                        Reporte de atención
                    </Link>
                    <form
                        onSubmit={filtrar}
                        className="flex flex-wrap items-end gap-4 rounded-2xl border border-borde bg-white p-5"
                    >
                        <label className="flex min-w-0 flex-col gap-2 text-[13px] font-medium">
                            Mes
                            <input
                                required
                                type="month"
                                name="mes"
                                max={mesActual}
                                value={formulario.mes}
                                onChange={cambiar}
                                className="rounded-lg border border-borde px-3 py-2.5 text-sm outline-none focus:border-primario"
                            />
                        </label>
                        <label className="flex min-w-0 flex-col gap-2 text-[13px] font-medium">
                            Integrante del equipo
                            <select
                                name="usuarioId"
                                value={formulario.usuarioId}
                                onChange={cambiar}
                                className="max-w-[260px] rounded-lg border border-borde bg-white px-3 py-2.5 text-sm outline-none focus:border-primario"
                            >
                                <option value="">Todo el equipo</option>
                                {usuarios.map((usuario) => (
                                    <option key={usuario.id} value={usuario.id}>
                                        {usuario.nombre}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <button
                            disabled={cargando}
                            type="submit"
                            className="rounded-lg bg-primario px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            Aplicar filtros
                        </button>
                        <p className="ml-auto py-2 text-[13px] text-secundario">
                            Horario de Guadalajara
                        </p>
                    </form>
                    {cargando && (
                        <p
                            role="status"
                            className="rounded-xl border border-borde bg-white p-5 text-sm text-secundario"
                        >
                            Consultando indicadores…
                        </p>
                    )}
                    {error && (
                        <p
                            role="alert"
                            className="rounded-xl border border-red-100 bg-red-50 p-5 text-sm text-red-700"
                        >
                            {error}{' '}
                            <button type="button" onClick={actualizar} className="ml-2 underline">
                                Reintentar
                            </button>
                        </p>
                    )}
                    {datos && (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                <TarjetaIndicador
                                    titulo="Conversaciones atendidas"
                                    valor={numero(resumen.atendidas)}
                                    descripcion="Conversaciones distintas con al menos una respuesta humana durante el mes."
                                    icono={UsersRound}
                                />
                                <TarjetaIndicador
                                    titulo="Primera respuesta"
                                    valor={tiempo(resumen.primeraRespuestaSegundos)}
                                    descripcion={`Promedio desde la solicitud de atención humana · ${numero(resumen.muestras)} mediciones.`}
                                    icono={Clock3}
                                />
                                <TarjetaIndicador
                                    titulo="Mensajes enviados"
                                    valor={numero(resumen.mensajesEnviados)}
                                    descripcion="Todas las respuestas humanas enviadas durante el mes, sin contar al bot."
                                    icono={Send}
                                />
                                <TarjetaIndicador
                                    titulo="Cierres realizados"
                                    valor={numero(resumen.cierres)}
                                    descripcion="Acciones de resolver en el periodo. Una conversación puede tener varios ciclos."
                                    icono={CheckCheck}
                                />
                            </div>
                            <GraficaActividad
                                dias={datos.actividadDiaria}
                                diasBot={datos.actividadDiariaBot}
                                mes={mesDelReporte}
                            />
                            <section className="overflow-hidden rounded-2xl border border-borde bg-white shadow-sm">
                                <div className="border-b border-borde p-5 sm:px-6">
                                    <h2 className="text-base font-semibold">
                                        Actividad por integrante
                                    </h2>
                                    <p className="mt-1 text-[13px] leading-5 text-secundario">
                                        <span className="capitalize">{mesDelReporte}</span>. Las
                                        cifras corresponden a quien respondió o realizó el cierre.
                                    </p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[700px] text-left text-sm">
                                        <thead className="bg-[#fafbfe] text-[13px] text-secundario">
                                            <tr>
                                                <th className="px-6 py-4 font-medium">
                                                    Integrante
                                                </th>
                                                <th className="px-5 py-4 font-medium">Atendidas</th>
                                                <th className="px-5 py-4 font-medium">
                                                    Primera respuesta
                                                </th>
                                                <th className="px-5 py-4 font-medium">
                                                    Mensajes enviados
                                                </th>
                                                <th className="px-5 py-4 font-medium">Cierres</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {datos.equipo.map((fila) => (
                                                <tr key={fila.id} className="border-t border-borde">
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center gap-3">
                                                            <Avatar
                                                                nombre={fila.nombre}
                                                                identificador={fila.id}
                                                            />
                                                            <div>
                                                                <p className="font-medium">
                                                                    {fila.nombre}
                                                                </p>
                                                                <p className="mt-0.5 text-[13px] text-secundario">
                                                                    {fila.rol === 'admin'
                                                                        ? 'Administrador'
                                                                        : 'Reclutador'}
                                                                    {!fila.activo
                                                                        ? ' · Inactivo'
                                                                        : ''}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-5 tabular-nums">
                                                        <ComparacionAtendidas
                                                            cantidad={fila.atendidas}
                                                            maximo={maximo}
                                                        />
                                                    </td>
                                                    <td className="px-5 py-5 tabular-nums">
                                                        {tiempo(fila.primeraRespuestaSegundos)}
                                                        <p className="mt-1 text-[13px] text-secundario">
                                                            {numero(fila.muestras)} mediciones
                                                        </p>
                                                    </td>
                                                    <td className="px-5 py-5 tabular-nums">
                                                        {numero(fila.mensajesEnviados)}
                                                    </td>
                                                    <td className="px-5 py-5 tabular-nums">
                                                        {numero(fila.cierres)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {!datos.equipo.length && (
                                    <p className="p-6 text-sm text-secundario">
                                        No hay integrantes para este filtro.
                                    </p>
                                )}
                                {!resumen.atendidas && !resumen.cierres && (
                                    <p className="border-t border-borde bg-blue-50/40 px-6 py-4 text-sm leading-6 text-secundario">
                                        Todavía no hay actividad registrada en este periodo. Los
                                        indicadores se completarán conforme el equipo atienda
                                        conversaciones.
                                    </p>
                                )}
                            </section>
                        </>
                    )}
                </div>
            </div>
        </main>
    )
}

export default Indicadores
