import { useEffect, useMemo, useRef, useState } from 'react'
import { Minus, Plus, Scan, GitBranch } from 'lucide-react'

const ordenGrupos = [
    'Inicio',
    'Vacantes',
    'Producción',
    'Mantenimiento',
    'Intendencia',
    'Incapacidades',
    'Constancias',
    'Recursos Humanos',
    'Inasistencias',
    'Otros',
]

function MapaFlujo({ nodos, seleccionado, seleccionar }) {
    const [escala, setEscala] = useState(0.85)
    const [centrar, setCentrar] = useState(true)
    const contenedor = useRef(null)
    const mapa = useMemo(() => {
        const grupos = [...new Set(nodos.map((nodo) => nodo.grupo))].sort(
            (a, b) =>
                (ordenGrupos.indexOf(a) < 0 ? 20 : ordenGrupos.indexOf(a)) -
                (ordenGrupos.indexOf(b) < 0 ? 20 : ordenGrupos.indexOf(b)),
        )
        const posiciones = new Map()
        let filas = 1
        grupos.forEach((grupo, columna) => {
            const elementos = nodos.filter((nodo) => nodo.grupo === grupo)
            filas = Math.max(filas, elementos.length)
            elementos.forEach((nodo, fila) =>
                posiciones.set(nodo.codigo, { x: 35 + columna * 280, y: 70 + fila * 160 }),
            )
        })
        return {
            grupos,
            posiciones,
            ancho: Math.max(700, grupos.length * 280 + 35),
            alto: Math.max(500, filas * 160 + 80),
        }
    }, [nodos])

    useEffect(() => {
        if (centrar && contenedor.current && mapa.posiciones.has(seleccionado)) {
            const posicion = mapa.posiciones.get(seleccionado)
            contenedor.current.scrollTo({
                left: Math.max(0, posicion.x * escala - 35),
                top: Math.max(0, posicion.y * escala - 70),
            })
        }
    }, [seleccionado, escala, mapa, centrar])

    const conexiones = nodos
        .filter((nodo) => nodo.codigo === seleccionado)
        .flatMap((nodo) => [
            ...nodo.opciones.map((opcion, indice) => ({
                origen: nodo.codigo,
                destino: opcion.destino,
                etiqueta: opcion.numero,
                puerto: 32 + (indice * 76) / Math.max(1, nodo.opciones.length - 1),
            })),
            ...(nodo.continuacion
                ? [{ origen: nodo.codigo, destino: nodo.continuacion, etiqueta: 'Confirmación' }]
                : []),
            ...(nodo.redireccion
                ? [{ origen: nodo.codigo, destino: nodo.redireccion, etiqueta: 'Redirigir' }]
                : []),
        ])
    const destinos = new Map()
    for (const conexion of conexiones) {
        const etiquetas = destinos.get(conexion.destino) || []
        destinos.set(conexion.destino, [...etiquetas, conexion.etiqueta])
    }

    return (
        <section
            aria-label="Mapa del flujo"
            className="flex h-full min-h-0 flex-col overflow-hidden bg-[#f6f9fe]"
        >
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-borde bg-white/90 px-4 py-3">
                <span className="flex items-center gap-2 text-[13px] font-medium text-secundario">
                    <GitBranch size={16} />
                    Mapa de conexiones
                </span>
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        aria-label="Alejar mapa"
                        onClick={() => setEscala((valor) => Math.max(0.1, valor - 0.1))}
                        className="rounded-lg p-2 text-secundario hover:bg-suave"
                    >
                        <Minus size={16} />
                    </button>
                    <span className="w-10 text-center text-[12px] text-secundario tabular-nums">
                        {Math.round(escala * 100)}%
                    </span>
                    <button
                        type="button"
                        aria-label="Acercar mapa"
                        onClick={() => setEscala((valor) => Math.min(1.4, valor + 0.1))}
                        className="rounded-lg p-2 text-secundario hover:bg-suave"
                    >
                        <Plus size={16} />
                    </button>
                    <button
                        type="button"
                        aria-label="Ver todo el flujo"
                        title="Ver todo el flujo"
                        onClick={() => {
                            setCentrar(false)
                            setEscala(
                                Math.max(
                                    0.1,
                                    Math.min(
                                        1,
                                        (contenedor.current.clientWidth - 20) / mapa.ancho,
                                        (contenedor.current.clientHeight - 20) / mapa.alto,
                                    ),
                                ),
                            )
                            contenedor.current.scrollTo({ left: 0, top: 0 })
                        }}
                        className="rounded-lg p-2 text-secundario hover:bg-suave"
                    >
                        <Scan size={16} />
                    </button>
                </div>
            </div>
            <div
                ref={contenedor}
                className="min-h-0 flex-1 overflow-auto overscroll-contain"
                style={{
                    backgroundImage: 'radial-gradient(#cbd9ed 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                }}
            >
                <div
                    style={{
                        width: mapa.ancho * escala,
                        height: mapa.alto * escala,
                        position: 'relative',
                    }}
                >
                    <div
                        style={{
                            width: mapa.ancho,
                            height: mapa.alto,
                            transform: `scale(${escala})`,
                            transformOrigin: 'top left',
                            position: 'absolute',
                        }}
                    >
                        <svg
                            aria-hidden="true"
                            width={mapa.ancho}
                            height={mapa.alto}
                            className="pointer-events-none absolute inset-0 overflow-visible"
                        >
                            <defs>
                                <marker
                                    id="flecha-flujo"
                                    markerWidth="11"
                                    markerHeight="11"
                                    refX="10"
                                    refY="5.5"
                                    orient="auto"
                                >
                                    <path d="M1,1 L10,5.5 L1,10 Z" fill="#477cd0" />
                                </marker>
                            </defs>
                            {conexiones.map((conexion, indice) => {
                                const desde = mapa.posiciones.get(conexion.origen)
                                const hasta = mapa.posiciones.get(conexion.destino)
                                if (!desde || !hasta) {
                                    return null
                                }
                                const haciaIzquierda = hasta.x < desde.x
                                const mismaColumna = hasta.x === desde.x
                                const direccion = haciaIzquierda ? -1 : 1
                                const inicioX = haciaIzquierda ? desde.x : desde.x + 215
                                const inicioY = desde.y + (conexion.puerto || 56)
                                const finX =
                                    haciaIzquierda || mismaColumna ? hasta.x + 221 : hasta.x - 6
                                const finY = hasta.y + 56
                                const curva = Math.max(45, Math.abs(finX - inicioX) / 2)
                                const lateral = desde.x + 260 + indice * 18
                                const controlInicialX = mismaColumna
                                    ? lateral
                                    : inicioX + direccion * curva
                                const controlFinalX = mismaColumna
                                    ? lateral
                                    : finX - direccion * curva
                                const recorrido = `M${inicioX},${inicioY} C${controlInicialX},${inicioY} ${controlFinalX},${finY} ${finX},${finY}`
                                // Colocar el numero sobre la curva, cerca de su flecha de llegada.
                                const avance =
                                    1 -
                                    Math.min(
                                        0.2,
                                        34 / (3 * Math.max(1, Math.abs(finX - controlFinalX))),
                                    )
                                const restante = 1 - avance
                                const etiquetaX =
                                    restante ** 3 * inicioX +
                                    3 * restante ** 2 * avance * controlInicialX +
                                    3 * restante * avance ** 2 * controlFinalX +
                                    avance ** 3 * finX
                                const etiquetaY =
                                    restante ** 3 * inicioY +
                                    3 * restante ** 2 * avance * inicioY +
                                    3 * restante * avance ** 2 * finY +
                                    avance ** 3 * finY
                                const esNumero = /^\d+$/.test(conexion.etiqueta)
                                const anchoEtiqueta = esNumero
                                    ? 34
                                    : Math.max(100, conexion.etiqueta.length * 8 + 20)
                                return (
                                    <g key={`${conexion.origen}-${indice}`}>
                                        <path
                                            d={recorrido}
                                            stroke="#6b96df"
                                            strokeWidth={1.6}
                                            fill="none"
                                            markerEnd="url(#flecha-flujo)"
                                        />
                                        <g>
                                            <rect
                                                x={etiquetaX - anchoEtiqueta / 2}
                                                y={etiquetaY - 17}
                                                width={anchoEtiqueta}
                                                height={34}
                                                rx={17}
                                                fill="#2563eb"
                                                stroke="white"
                                                strokeWidth={3}
                                            />
                                            <text
                                                x={etiquetaX}
                                                y={etiquetaY}
                                                fill="white"
                                                fontSize={esNumero ? 18 : 13}
                                                fontWeight={700}
                                                textAnchor="middle"
                                                dominantBaseline="central"
                                            >
                                                {conexion.etiqueta}
                                            </text>
                                        </g>
                                    </g>
                                )
                            })}
                        </svg>
                        {mapa.grupos.map((grupo, indice) => (
                            <span
                                key={grupo}
                                className="absolute text-[12px] font-semibold tracking-wider text-secundario uppercase"
                                style={{ left: 35 + indice * 280, top: 28 }}
                            >
                                {grupo}
                            </span>
                        ))}
                        {nodos.map((nodo) => {
                            const posicion = mapa.posiciones.get(nodo.codigo)
                            const esActual = nodo.codigo === seleccionado
                            const opcionesDestino = destinos.get(nodo.codigo)
                            return (
                                <button
                                    key={nodo.codigo}
                                    type="button"
                                    aria-pressed={nodo.codigo === seleccionado}
                                    aria-label={`Editar paso ${nodo.codigo}: ${nodo.titulo}`}
                                    onClick={() => {
                                        setCentrar(true)
                                        seleccionar(nodo.codigo)
                                    }}
                                    className={`absolute w-[215px] rounded-2xl border bg-white p-4 text-left shadow-sm transition hover:opacity-100 hover:shadow-md focus-visible:opacity-100 ${esActual ? 'border-primario ring-2 ring-blue-100' : opcionesDestino ? 'border-blue-300 ring-2 ring-blue-50' : nodo.estado === 'retirado' ? 'border-dashed border-slate-300 opacity-45' : 'border-borde opacity-50'}`}
                                    style={{ left: posicion.x, top: posicion.y }}
                                >
                                    <div className="mb-2 flex items-center justify-between">
                                        <span className="rounded-md bg-blue-50 px-2 py-1 text-[12px] font-semibold text-primario">
                                            {nodo.codigo}
                                        </span>
                                        {(esActual || opcionesDestino) && (
                                            <span
                                                title={
                                                    esActual
                                                        ? 'Paso seleccionado'
                                                        : `Desde ${seleccionado}: ${opcionesDestino.join(', ')}`
                                                }
                                                className={`max-w-[110px] truncate rounded-md px-2 py-1 text-[11px] font-semibold ${esActual ? 'bg-primario text-white' : 'bg-blue-50 text-blue-700'}`}
                                            >
                                                {esActual
                                                    ? 'Paso actual'
                                                    : `Destino · ${opcionesDestino.join(', ')}`}
                                            </span>
                                        )}
                                        <span
                                            className={`size-2 rounded-full ${nodo.estado === 'pendiente' ? 'bg-amber-400' : nodo.estado === 'retirado' ? 'bg-slate-300' : 'bg-blue-500'}`}
                                        />
                                    </div>
                                    <p className="truncate text-[13px] font-semibold">
                                        {nodo.titulo}
                                    </p>
                                    <p className="mt-1 truncate text-[12px] text-secundario">
                                        {nodo.texto || 'Redirección de navegación'}
                                    </p>
                                </button>
                            )
                        })}
                    </div>
                </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-4 border-t border-borde bg-white/90 px-4 py-2.5 text-[12px] text-secundario">
                <span>Líneas del paso seleccionado</span>
                {[
                    ['bg-blue-500', 'Activo'],
                    ['bg-amber-400', 'Pendiente técnico'],
                    ['bg-slate-300', 'Retirado'],
                ].map(([color, texto]) => (
                    <span key={texto} className="flex items-center gap-1.5">
                        <span className={`size-1.5 rounded-full ${color}`} />
                        {texto}
                    </span>
                ))}
            </div>
        </section>
    )
}

export default MapaFlujo
