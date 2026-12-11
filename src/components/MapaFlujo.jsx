import { useEffect, useMemo, useRef, useState } from 'react'
import {
    Minus,
    Plus,
    Scan,
    GitBranch,
    ArrowDown,
    ArrowUp,
    ArrowLeft,
    ArrowRight,
    Pencil,
} from 'lucide-react'
import { obtenerPosicionesFlujo, estaPasoHabilitado } from '../helpers/mapaFlujo.js'

function MapaFlujo({
    nodos,
    seleccionado,
    seleccionar,
    codigos,
    mover,
    crearPaso,
    ocupado,
    grupos,
    editarGrupos,
}) {
    const [escala, setEscala] = useState(0.85)
    const [centrar, setCentrar] = useState(true)
    const contenedor = useRef(null)
    const inicioArrastre = useRef(null)
    const omitirClick = useRef(false)
    const seleccionAnterior = useRef(seleccionado)
    const [arrastre, setArrastre] = useState(null)
    const mapa = useMemo(() => {
        const celdas = obtenerPosicionesFlujo(nodos, grupos)
        const posiciones = new Map()
        for (const [codigo, posicion] of celdas) {
            posiciones.set(
                codigo,
                arrastre?.codigo === codigo
                    ? { x: arrastre.x, y: arrastre.y }
                    : { x: 35 + posicion.columna * 280, y: 70 + posicion.fila * 160 },
            )
        }
        return {
            celdas,
            posiciones,
            ancho: Math.max(
                700,
                ...grupos.map((grupo) => 35 + grupo.columna * 280 + 320),
                ...[...posiciones.values()].map((posicion) => posicion.x + 320),
            ),
            alto: Math.max(500, ...[...posiciones.values()].map((posicion) => posicion.y + 240)),
        }
    }, [nodos, arrastre, grupos])

    useEffect(() => {
        const cambio = seleccionAnterior.current !== seleccionado
        seleccionAnterior.current = seleccionado
        if (
            (centrar || cambio) &&
            !arrastre &&
            contenedor.current &&
            mapa.posiciones.has(seleccionado)
        ) {
            const posicion = mapa.posiciones.get(seleccionado)
            contenedor.current.scrollTo({
                left: Math.max(0, posicion.x * escala - 35),
                top: Math.max(0, posicion.y * escala - 70),
            })
        }
    }, [seleccionado, escala, mapa, centrar, arrastre])

    const desplazar = (columna, fila) => {
        const actual = mapa.celdas.get(seleccionado)
        if (actual) {
            setCentrar(true)
            mover(seleccionado, { columna: actual.columna + columna, fila: actual.fila + fila })
        }
    }

    const terminarArrastre = (evento, cancelar = false) => {
        const inicio = inicioArrastre.current
        if (!inicio) {
            return
        }
        if (arrastre && !cancelar) {
            mover(inicio.codigo, {
                columna: Math.min(99, Math.max(0, Math.round((arrastre.x - 35) / 280))),
                fila: Math.min(99, Math.max(0, Math.round((arrastre.y - 70) / 160))),
            })
        }
        inicioArrastre.current = null
        setArrastre(null)
        if (evento.currentTarget.hasPointerCapture(evento.pointerId)) {
            evento.currentTarget.releasePointerCapture(evento.pointerId)
        }
    }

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
            <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-borde bg-white/90 px-4 py-2 text-[12px]">
                <span className="mr-1 font-medium text-secundario">
                    Acomodar {codigos[seleccionado]}
                </span>
                {[
                    [-1, 0, 'Mover a la izquierda', ArrowLeft],
                    [0, -1, 'Mover hacia arriba', ArrowUp],
                    [0, 1, 'Mover hacia abajo', ArrowDown],
                    [1, 0, 'Mover a la derecha', ArrowRight],
                ].map(([columna, fila, etiqueta, Icono]) => (
                    <button
                        key={etiqueta}
                        type="button"
                        aria-label={etiqueta}
                        title={etiqueta}
                        disabled={
                            ocupado ||
                            !mapa.celdas.has(seleccionado) ||
                            mapa.celdas.get(seleccionado).columna + columna < 0 ||
                            mapa.celdas.get(seleccionado).fila + fila < 0 ||
                            mapa.celdas.get(seleccionado).columna + columna > 99 ||
                            mapa.celdas.get(seleccionado).fila + fila > 99
                        }
                        onClick={() => desplazar(columna, fila)}
                        className="rounded-lg border border-borde p-2 text-primario hover:bg-blue-50 disabled:opacity-30"
                    >
                        <Icono size={15} />
                    </button>
                ))}
                <span className="mx-1 h-5 border-l border-borde" />
                {['abajo', 'derecha'].map((direccion) => (
                    <button
                        key={direccion}
                        type="button"
                        disabled={ocupado || nodos.length >= 100}
                        onClick={() => crearPaso(direccion)}
                        className="flex items-center gap-1 rounded-lg border border-blue-100 px-2 py-2 text-primario hover:bg-blue-50 disabled:opacity-30"
                    >
                        <Plus size={14} /> Agregar{' '}
                        {direccion === 'abajo' ? 'debajo' : 'a la derecha'}
                    </button>
                ))}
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
                        {grupos.map((grupo) => (
                            <div
                                key={grupo.nombre}
                                className="absolute flex w-[215px] items-center justify-between gap-2 rounded-lg border border-blue-100 bg-white/95 px-3 py-2 shadow-sm"
                                style={{ left: 35 + grupo.columna * 280, top: 14 }}
                            >
                                <button
                                    type="button"
                                    onClick={editarGrupos}
                                    disabled={ocupado}
                                    title={`Renombrar grupo ${grupo.nombre}`}
                                    aria-label={`Editar grupo ${grupo.nombre}`}
                                    className="flex min-w-0 items-center gap-2 text-left text-[12px] font-semibold text-profundo hover:text-primario"
                                >
                                    <span className="truncate">{grupo.nombre}</span>
                                    <Pencil size={12} className="shrink-0 text-secundario" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => crearPaso('abajo', grupo.nombre)}
                                    disabled={ocupado || nodos.length >= 100}
                                    aria-label={`Agregar paso en ${grupo.nombre}`}
                                    title={`Agregar paso en ${grupo.nombre}`}
                                    className="shrink-0 rounded p-1 text-primario hover:bg-blue-50 disabled:opacity-30"
                                >
                                    <Plus size={14} />
                                </button>
                            </div>
                        ))}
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
                        {nodos.map((nodo) => {
                            const posicion = mapa.posiciones.get(nodo.codigo)
                            const esActual = nodo.codigo === seleccionado
                            const desactivado =
                                nodo.estado !== 'pendiente' && !estaPasoHabilitado(nodo)
                            const opcionesDestino = destinos.get(nodo.codigo)
                            return (
                                <button
                                    key={nodo.codigo}
                                    type="button"
                                    aria-pressed={nodo.codigo === seleccionado}
                                    aria-label={`Editar paso ${codigos[nodo.codigo]}: ${nodo.titulo}`}
                                    onPointerDown={(evento) => {
                                        if (ocupado || evento.button !== 0) {
                                            return
                                        }
                                        omitirClick.current = false
                                        setCentrar(false)
                                        inicioArrastre.current = {
                                            codigo: nodo.codigo,
                                            x: evento.clientX,
                                            y: evento.clientY,
                                            posicion,
                                        }
                                        evento.currentTarget.setPointerCapture(evento.pointerId)
                                    }}
                                    onPointerMove={(evento) => {
                                        const inicio = inicioArrastre.current
                                        if (!inicio || inicio.codigo !== nodo.codigo) {
                                            return
                                        }
                                        const x = (evento.clientX - inicio.x) / escala
                                        const y = (evento.clientY - inicio.y) / escala
                                        if (Math.abs(x) + Math.abs(y) > 8) {
                                            omitirClick.current = true
                                            setArrastre({
                                                codigo: nodo.codigo,
                                                x: Math.max(35, inicio.posicion.x + x),
                                                y: Math.max(70, inicio.posicion.y + y),
                                            })
                                        }
                                    }}
                                    onPointerUp={(evento) => terminarArrastre(evento)}
                                    onPointerCancel={(evento) => terminarArrastre(evento, true)}
                                    onClick={() => {
                                        if (omitirClick.current) {
                                            omitirClick.current = false
                                            return
                                        }
                                        setCentrar(true)
                                        seleccionar(nodo.codigo)
                                    }}
                                    className={`absolute w-[215px] rounded-2xl border p-4 text-left shadow-sm transition hover:opacity-100 hover:shadow-md focus-visible:opacity-100 ${desactivado ? 'border-dashed border-slate-300 bg-slate-50 opacity-60' : 'bg-white'} ${esActual ? 'border-primario ring-2 ring-blue-100' : opcionesDestino ? 'border-blue-300 ring-2 ring-blue-50' : 'border-borde opacity-50'}`}
                                    style={{
                                        left: posicion.x,
                                        top: posicion.y,
                                        touchAction: 'none',
                                        cursor: ocupado
                                            ? 'default'
                                            : arrastre?.codigo === nodo.codigo
                                              ? 'grabbing'
                                              : 'grab',
                                        zIndex: arrastre?.codigo === nodo.codigo ? 10 : 1,
                                    }}
                                >
                                    <div className="mb-2 flex items-center justify-between">
                                        <span className="rounded-md bg-blue-50 px-2 py-1 text-[12px] font-semibold text-primario">
                                            {codigos[nodo.codigo]}
                                        </span>
                                        {(esActual || opcionesDestino) && (
                                            <span
                                                title={
                                                    esActual
                                                        ? 'Paso seleccionado'
                                                        : `Desde ${codigos[seleccionado]}: ${opcionesDestino.join(', ')}`
                                                }
                                                className={`max-w-[110px] truncate rounded-md px-2 py-1 text-[11px] font-semibold ${esActual ? 'bg-primario text-white' : 'bg-blue-50 text-blue-700'}`}
                                            >
                                                {esActual
                                                    ? 'Paso actual'
                                                    : `Destino · ${opcionesDestino.join(', ')}`}
                                            </span>
                                        )}
                                        <span
                                            className={`size-2 rounded-full ${nodo.estado === 'pendiente' ? 'bg-amber-400' : desactivado ? 'bg-slate-300' : 'bg-blue-500'}`}
                                        />
                                    </div>
                                    <p className="truncate text-[13px] font-semibold">
                                        {nodo.titulo}
                                    </p>
                                    <p className="mt-1 truncate text-[12px] text-secundario">
                                        {nodo.texto || 'Redirección de navegación'}
                                    </p>
                                    <p className="mt-2 truncate text-[11px] text-secundario">
                                        {desactivado ? `${nodo.grupo} · Desactivado` : nodo.grupo}
                                    </p>
                                </button>
                            )
                        })}
                    </div>
                </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-4 border-t border-borde bg-white/90 px-4 py-2.5 text-[12px] text-secundario">
                <span title="Guardar borrador conserva la distribución">
                    Arrastra o usa las flechas
                </span>
                {[
                    ['bg-blue-500', 'Activo'],
                    ['bg-amber-400', 'Pendiente técnico'],
                    ['bg-slate-300', 'Desactivado'],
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
