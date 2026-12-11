import { useState } from 'react'
import { Bot, CalendarDays, CircleDot, UsersRound } from 'lucide-react'

const FILAS = 8
const COLORES = [
    '#2563eb',
    '#3478ed',
    '#4889ef',
    '#609af2',
    '#7baef5',
    '#96bff7',
    '#b1cff9',
    '#c9ddfb',
]
const COLORES_BOT = [
    '#0f766e',
    '#13867d',
    '#22978d',
    '#3ca99f',
    '#59bab1',
    '#7acbc3',
    '#9cdcd5',
    '#bfebe6',
]
const numero = (valor) => Number(valor).toLocaleString('es-MX')
const formatearDia = (fecha) =>
    new Intl.DateTimeFormat('es-MX', {
        day: 'numeric',
        month: 'long',
        timeZone: 'America/Mexico_City',
    }).format(new Date(`${fecha}T12:00:00Z`))

function GraficaActividad({ dias: diasEquipo = [], diasBot = [], mes }) {
    const [vista, setVista] = useState('equipo')
    const [fechaActiva, setFechaActiva] = useState(null)
    const esBot = vista === 'bot'
    const dias = esBot ? diasBot : diasEquipo
    const colores = esBot ? COLORES_BOT : COLORES
    const responsable = esBot ? 'el bot' : 'el equipo'
    const diaElegido = dias.find((dia) => dia.fecha === fechaActiva && !dia.futuro)
    const maximo = Math.max(0, ...dias.map((dia) => dia.atendidas))
    const objetivo = Math.max(1, maximo / FILAS)
    const potencia = 10 ** Math.floor(Math.log10(objetivo))
    const paso = [1, 2, 5, 10].find((valor) => valor * potencia >= objetivo) * potencia
    const mayor = dias.find((dia) => dia.atendidas === maximo && !dia.futuro)
    const activo = diaElegido || mayor

    return (
        <section
            aria-labelledby="titulo-actividad-mensual"
            className="overflow-hidden rounded-2xl border border-borde bg-white shadow-sm"
        >
            <header className="flex flex-wrap items-start justify-between gap-4 px-5 pt-5 sm:px-6">
                <div>
                    <div className="flex items-center gap-2">
                        <CircleDot size={17} className="text-primario" aria-hidden="true" />
                        <h2 id="titulo-actividad-mensual" className="text-base font-semibold">
                            Actividad durante el mes
                        </h2>
                    </div>
                    <p className="mt-1 text-[13px] text-secundario">
                        Conversaciones distintas atendidas por {responsable} cada día ·{' '}
                        <span className="capitalize">{mes}</span>
                    </p>
                    {esBot && (
                        <p className="mt-1 text-[12px] text-secundario">
                            Actividad de todo el bot, independiente del integrante seleccionado.
                        </p>
                    )}
                </div>
                <div
                    role="group"
                    aria-label="Mostrar actividad del equipo o del bot"
                    className="flex shrink-0 gap-1 rounded-xl border border-borde bg-slate-50 p-1"
                >
                    {[
                        { valor: 'equipo', etiqueta: 'Equipo', Icono: UsersRound },
                        { valor: 'bot', etiqueta: 'Bot', Icono: Bot },
                    ].map(({ valor, etiqueta, Icono }) => (
                        <button
                            key={valor}
                            type="button"
                            aria-pressed={vista === valor}
                            onClick={() => {
                                setVista(valor)
                                setFechaActiva(null)
                            }}
                            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primario ${vista === valor ? 'bg-white text-primario shadow-sm' : 'text-secundario hover:bg-white/60'}`}
                        >
                            <Icono size={15} aria-hidden="true" />
                            {etiqueta}
                        </button>
                    ))}
                </div>
                <div
                    aria-live="polite"
                    aria-atomic="true"
                    className="min-h-12 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-2 text-[13px]"
                >
                    {activo && (maximo > 0 || diaElegido) ? (
                        <>
                            <p className="flex items-center gap-2 text-secundario">
                                <CalendarDays size={13} aria-hidden="true" />
                                {formatearDia(activo.fecha)}
                                {!diaElegido && (
                                    <span className="text-primario">· Mayor actividad</span>
                                )}
                            </p>
                            <p className="mt-1 font-semibold text-primario">
                                {numero(activo.atendidas)}{' '}
                                {activo.atendidas === 1
                                    ? 'conversación atendida'
                                    : 'conversaciones atendidas'}
                            </p>
                        </>
                    ) : (
                        <p className="py-1.5 text-secundario">
                            Sin actividad registrada en este mes
                        </p>
                    )}
                </div>
            </header>
            <div className="overflow-x-auto px-4 pt-5 pb-2 sm:px-5">
                <div className="flex gap-2" style={{ minWidth: `${44 + dias.length * 26}px` }}>
                    <div
                        aria-hidden="true"
                        className="w-9 shrink-0 text-right text-[13px] text-secundario"
                    >
                        <div className="flex flex-col gap-2 py-3">
                            {Array.from({ length: FILAS }, (_, indice) => (
                                <span key={indice} className="h-4 leading-4 tabular-nums">
                                    {(FILAS - indice) % 2 === 0
                                        ? numero((FILAS - indice) * paso)
                                        : ''}
                                </span>
                            ))}
                        </div>
                        <span className="mt-2 block leading-5">0</span>
                    </div>
                    <div
                        role="group"
                        aria-label={`Conversaciones atendidas por ${responsable} cada día`}
                        className="grid min-w-0 flex-1 gap-1"
                        style={{
                            gridTemplateColumns: `repeat(${Math.max(1, dias.length)}, minmax(20px, 1fr))`,
                        }}
                    >
                        {dias.map((dia) => {
                            const seleccionado = Boolean(
                                (maximo > 0 || diaElegido) && activo?.fecha === dia.fecha,
                            )
                            const descripcion = `${formatearDia(dia.fecha)}: ${dia.futuro ? 'por transcurrir' : `${numero(dia.atendidas)} conversaciones atendidas por ${responsable}`}`
                            return (
                                <button
                                    key={dia.fecha}
                                    type="button"
                                    disabled={dia.futuro}
                                    aria-label={descripcion}
                                    aria-pressed={seleccionado}
                                    title={descripcion}
                                    onMouseEnter={() => setFechaActiva(dia.fecha)}
                                    onFocus={() => setFechaActiva(dia.fecha)}
                                    onClick={() => setFechaActiva(dia.fecha)}
                                    className={`flex min-w-0 flex-col items-center rounded-xl outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primario disabled:cursor-default ${seleccionado ? 'bg-blue-50' : 'hover:bg-slate-50 disabled:hover:bg-transparent'}`}
                                >
                                    <span aria-hidden="true" className="flex flex-col gap-2 py-3">
                                        {Array.from({ length: FILAS }, (_, indice) => {
                                            const nivel = FILAS - indice
                                            const fraccion =
                                                Math.min(
                                                    1,
                                                    Math.max(
                                                        0,
                                                        (dia.atendidas - (nivel - 1) * paso) / paso,
                                                    ),
                                                ) * 100
                                            return (
                                                <span
                                                    key={nivel}
                                                    className="block size-4 rounded-full"
                                                    style={{
                                                        background: dia.futuro
                                                            ? '#f4f6fa'
                                                            : `linear-gradient(to top, ${colores[nivel - 1]} ${fraccion}%, #edf2f8 ${fraccion}%)`,
                                                    }}
                                                />
                                            )
                                        })}
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className={`mt-2 pb-2 text-[13px] leading-5 tabular-nums ${dia.futuro ? 'text-slate-300' : seleccionado ? 'font-semibold text-primario' : 'text-secundario'}`}
                                    >
                                        {Number(dia.fecha.slice(-2))}
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                </div>
            </div>
            <footer className="flex flex-wrap items-center justify-between gap-2 px-5 pt-1 pb-4 text-[13px] text-secundario sm:px-6">
                <span className="flex items-center gap-2">
                    <span
                        aria-hidden="true"
                        className="size-2 rounded-full"
                        style={{ backgroundColor: colores[0] }}
                    />
                    Conversaciones atendidas por {responsable}
                </span>
                <span>
                    Escala: 1 punto = {numero(paso)}{' '}
                    {paso === 1 ? 'conversación' : 'conversaciones'}
                </span>
            </footer>
        </section>
    )
}

export default GraficaActividad
