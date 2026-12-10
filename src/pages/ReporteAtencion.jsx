import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, FileSpreadsheet, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import Avatar from '../components/Avatar.jsx'
import useAuth from '../hooks/useAuth.jsx'
import useReporteAtencion from '../hooks/useReporteAtencion.jsx'

const fecha = (valor) =>
    valor
        ? new Intl.DateTimeFormat('es-MX', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
              timeZone: 'America/Mexico_City',
          }).format(new Date(valor))
        : 'Sin cierre'
const tiempo = (segundos) => {
    if (segundos === null) {
        return 'Sin datos'
    }
    if (segundos < 60) {
        return `${Math.round(segundos)} s`
    }
    return `${(segundos / 60).toLocaleString('es-MX', { maximumFractionDigits: 1 })} min`
}

function ReporteAtencion() {
    const { auth } = useAuth()
    const {
        filtros,
        setFiltros,
        datos,
        opciones,
        cargando,
        error,
        exportando,
        errorExportacion,
        exportar,
        actualizar,
    } = useReporteAtencion()
    const [formulario, setFormulario] = useState(filtros)
    const [mesActual] = useState(() => new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 7))
    const cambiar = (evento) => {
        setFormulario((anterior) => ({ ...anterior, [evento.target.name]: evento.target.value }))
    }
    const aplicar = (evento) => {
        evento.preventDefault()
        setFiltros({ ...formulario, pagina: 1 })
    }
    const paginas = Math.max(1, Math.ceil((datos?.total || 0) / 25))
    const claseFiltro =
        'rounded-lg border border-borde bg-white px-3 py-2.5 text-sm outline-none focus:border-primario'

    return (
        <main className="fondo-lateral flex h-full min-h-0 flex-col overflow-hidden">
            <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-borde bg-white px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                    <span className="rounded-xl bg-suave p-2.5 text-primario">
                        <FileSpreadsheet size={20} />
                    </span>
                    <div>
                        <h1 className="text-base font-semibold">Reporte de atención</h1>
                        <p className="mt-1 text-[13px] text-secundario">
                            Detalle de los casos de atención · Optimex
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={actualizar}
                        disabled={cargando}
                        aria-label="Actualizar reporte"
                        className="rounded-lg border border-borde p-2.5 text-secundario hover:bg-suave disabled:opacity-40"
                    >
                        <RefreshCw size={17} />
                    </button>
                    <button
                        type="button"
                        onClick={exportar}
                        disabled={cargando || exportando || !datos?.total}
                        className="flex items-center gap-2 rounded-lg bg-primario px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        <Download size={16} />
                        {exportando ? 'Exportando…' : 'Exportar a Excel'}
                    </button>
                </div>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
                <div className="mx-auto max-w-[1500px] space-y-5">
                    <nav
                        aria-label="Reportes"
                        className="flex flex-wrap gap-4 text-sm text-primario md:hidden"
                    >
                        <Link to="/panel/indicadores">Indicadores</Link>
                        <Link to="/panel/conversaciones">Conversaciones</Link>
                    </nav>
                    <form
                        onSubmit={aplicar}
                        className="flex flex-wrap items-end gap-4 rounded-2xl border border-borde bg-white p-5 shadow-sm"
                    >
                        <label className="flex min-w-0 flex-col gap-2 text-[13px] font-medium">
                            Mes
                            <input
                                type="month"
                                name="mes"
                                required
                                max={mesActual}
                                value={formulario.mes}
                                onChange={cambiar}
                                className={claseFiltro}
                            />
                        </label>
                        <label className="flex min-w-0 flex-col gap-2 text-[13px] font-medium">
                            Reclutador
                            <select
                                name="usuarioId"
                                value={formulario.usuarioId}
                                onChange={cambiar}
                                className={`${claseFiltro} max-w-[250px]`}
                            >
                                <option value="">
                                    {auth.rol === 'admin' ? 'Todo el equipo' : 'Mis casos'}
                                </option>
                                {opciones.usuarios.map((usuario) => (
                                    <option key={usuario.id} value={usuario.id}>
                                        {usuario.nombre}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="flex min-w-0 flex-col gap-2 text-[13px] font-medium">
                            Vacante
                            <select
                                name="vacanteId"
                                value={formulario.vacanteId}
                                onChange={cambiar}
                                className={`${claseFiltro} max-w-[220px]`}
                            >
                                <option value="">Todas las vacantes</option>
                                {opciones.vacantes.map((vacante) => (
                                    <option key={vacante.id} value={vacante.id}>
                                        {vacante.nombre}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <button
                            type="submit"
                            disabled={cargando || exportando}
                            className="rounded-lg bg-primario px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            Aplicar filtros
                        </button>
                    </form>
                    {(error || errorExportacion) && (
                        <div
                            role="alert"
                            className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
                        >
                            {error || errorExportacion}
                            {error && (
                                <button
                                    type="button"
                                    onClick={actualizar}
                                    className="ml-3 underline"
                                >
                                    Reintentar
                                </button>
                            )}
                        </div>
                    )}
                    <section
                        aria-labelledby="titulo-casos"
                        className="overflow-hidden rounded-2xl border border-borde bg-white shadow-sm"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borde px-6 py-5">
                            <h2 id="titulo-casos" className="text-base font-semibold">
                                Casos de atención
                            </h2>
                            <span className="text-[13px] text-secundario">
                                Horario de Guadalajara
                            </span>
                        </div>
                        {cargando ? (
                            <p role="status" className="p-10 text-center text-sm text-secundario">
                                Consultando reporte…
                            </p>
                        ) : datos?.filas.length ? (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[800px] text-left text-sm">
                                    <thead className="bg-[#fafbfe] text-[13px] text-secundario">
                                        <tr>
                                            {[
                                                'Candidato',
                                                'Vacante',
                                                'Reclutador',
                                                'Primera respuesta',
                                                'Último cierre',
                                            ].map((titulo) => (
                                                <th key={titulo} className="px-6 py-4 font-medium">
                                                    {titulo}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {datos.filas.map((fila) => (
                                            <tr
                                                key={fila.id}
                                                className="border-t border-borde transition-colors hover:bg-blue-50/40"
                                            >
                                                <td className="px-6 py-5">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar
                                                            nombre={fila.candidato}
                                                            identificador={fila.id}
                                                        />
                                                        <span className="font-medium">
                                                            {fila.candidato}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <span className="inline-flex rounded-full bg-blue-50 px-3 py-1.5 text-[13px] font-medium text-primario">
                                                        {fila.vacante}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5">{fila.reclutador}</td>
                                                <td className="px-6 py-5 tabular-nums">
                                                    {tiempo(fila.primeraRespuestaSegundos)}
                                                </td>
                                                <td className="px-6 py-5 tabular-nums">
                                                    <span
                                                        className={
                                                            fila.cierre
                                                                ? 'text-tinta'
                                                                : 'text-secundario'
                                                        }
                                                    >
                                                        {fecha(fila.cierre)}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            !error && (
                                <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
                                    <span className="rounded-2xl bg-suave p-4 text-primario">
                                        <FileSpreadsheet size={28} />
                                    </span>
                                    <p className="text-sm font-medium">
                                        No hay casos para estos filtros
                                    </p>
                                    <p className="max-w-sm text-[13px] text-secundario">
                                        Selecciona otro mes, integrante o vacante para consultar su
                                        actividad.
                                    </p>
                                </div>
                            )
                        )}
                        {datos && !cargando && (
                            <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-borde px-6 py-4 text-[13px] text-secundario">
                                <span>
                                    {datos.total.toLocaleString('es-MX')} resultados · Página{' '}
                                    {filtros.pagina} de {paginas}
                                </span>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        aria-label="Página anterior"
                                        disabled={filtros.pagina <= 1}
                                        onClick={() =>
                                            setFiltros((anterior) => ({
                                                ...anterior,
                                                pagina: anterior.pagina - 1,
                                            }))
                                        }
                                        className="rounded-lg border border-borde p-2 hover:bg-suave disabled:opacity-30"
                                    >
                                        <ChevronLeft size={17} />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label="Página siguiente"
                                        disabled={filtros.pagina >= paginas}
                                        onClick={() =>
                                            setFiltros((anterior) => ({
                                                ...anterior,
                                                pagina: anterior.pagina + 1,
                                            }))
                                        }
                                        className="rounded-lg border border-borde p-2 hover:bg-suave disabled:opacity-30"
                                    >
                                        <ChevronRight size={17} />
                                    </button>
                                </div>
                            </footer>
                        )}
                    </section>
                </div>
            </div>
        </main>
    )
}

export default ReporteAtencion
