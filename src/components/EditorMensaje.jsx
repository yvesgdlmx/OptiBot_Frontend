import { useLayoutEffect, useRef, useState } from 'react'
import { Check, LoaderCircle, SpellCheck, X } from 'lucide-react'
import useCorrectorOrtografico from '../hooks/useCorrectorOrtografico.jsx'
import { aplicarCorreccion } from '../helpers/ortografia.js'

function EditorMensaje({ value, onChange, disabled }) {
    const campo = useRef(null)
    const capa = useRef(null)
    const [seleccion, setSeleccion] = useState(null)
    const { estado, errores, sugerencias, pedirSugerencias, ignorar, reintentar, revisando } =
        useCorrectorOrtografico(value)
    const seleccionada = errores.find(
        (error) => error.inicio === seleccion?.inicio && error.palabra === seleccion?.palabra,
    )
    const clave = seleccionada ? `${seleccionada.inicio}:${seleccionada.palabra}` : null
    const opciones = sugerencias?.clave === clave ? sugerencias.opciones : null

    const sincronizarCapa = () => {
        if (campo.current && capa.current) {
            capa.current.style.width = `${campo.current.clientWidth}px`
            capa.current.style.transform = `translateY(-${campo.current.scrollTop}px)`
        }
    }
    useLayoutEffect(() => {
        const elemento = campo.current
        const observador = new ResizeObserver(sincronizarCapa)
        observador.observe(elemento)
        sincronizarCapa()
        return () => observador.disconnect()
    }, [])

    const abrirSugerencias = (error) => {
        setSeleccion(error)
        pedirSugerencias(error)
        campo.current.focus({ preventScroll: true })
        campo.current.setSelectionRange(error.inicio, error.fin)
    }
    const corregir = (sugerencia) => {
        const texto = aplicarCorreccion(value, seleccionada, sugerencia)
        if (texto === null) {
            return
        }
        const posicion = seleccionada.inicio + sugerencia.length
        onChange(texto)
        setSeleccion(null)
        requestAnimationFrame(() => {
            campo.current?.focus({ preventScroll: true })
            campo.current?.setSelectionRange(posicion, posicion)
        })
    }

    const fragmentos = []
    let posicion = 0
    for (const error of errores) {
        fragmentos.push(value.slice(posicion, error.inicio))
        fragmentos.push(
            <span
                key={error.inicio}
                className="underline decoration-red-500 decoration-wavy decoration-2 underline-offset-4"
            >
                {error.palabra}
            </span>,
        )
        posicion = error.fin
    }
    fragmentos.push(value.slice(posicion), '\u200b')

    return (
        <div>
            <div className="relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden bg-white"
                >
                    <div
                        ref={capa}
                        className="whitespace-pre-wrap p-3 text-[13px] leading-6 text-transparent [overflow-wrap:anywhere]"
                    >
                        {fragmentos}
                    </div>
                </div>
                <textarea
                    ref={campo}
                    id="mensaje"
                    lang="es-MX"
                    spellCheck={false}
                    value={value}
                    maxLength={4096}
                    disabled={disabled}
                    onChange={(evento) => onChange(evento.target.value)}
                    onScroll={sincronizarCapa}
                    onClick={() => {
                        const cursor = campo.current.selectionStart
                        const error = errores.find(
                            (palabra) => cursor >= palabra.inicio && cursor <= palabra.fin,
                        )
                        if (error) {
                            abrirSugerencias(error)
                        } else {
                            setSeleccion(null)
                        }
                    }}
                    aria-describedby="estado-corrector"
                    placeholder="Escribe un mensaje..."
                    className="relative block h-24 w-full resize-none border-0 bg-transparent p-3 text-[13px] leading-6 text-tinta outline-none [overflow-wrap:anywhere] disabled:bg-slate-50"
                />
            </div>
            <div className="border-t border-borde/70 px-3 py-2.5">
                <div
                    id="estado-corrector"
                    role="status"
                    className={`flex items-center gap-2 text-[12px] ${estado === 'error' ? 'text-amber-800' : errores.length ? 'text-red-600' : 'text-secundario'}`}
                >
                    {estado === 'cargando' || revisando ? (
                        <LoaderCircle size={15} className="shrink-0 animate-spin" />
                    ) : errores.length ? (
                        <SpellCheck size={16} className="shrink-0" />
                    ) : (
                        <Check size={15} className="shrink-0 text-primario" />
                    )}
                    <span>
                        {estado === 'error'
                            ? 'No se pudo cargar el corrector.'
                            : estado === 'cargando'
                              ? 'Cargando corrector en español...'
                              : revisando
                                ? 'Revisando ortografía...'
                                : errores.length
                                  ? `${errores.length} ${errores.length === 1 ? 'palabra por revisar' : 'palabras por revisar'} · Selecciona una para ver sugerencias`
                                  : value.trim()
                                    ? 'No se detectaron errores ortográficos'
                                    : 'Corrector en español activo'}
                    </span>
                    {estado === 'error' && (
                        <button
                            type="button"
                            onClick={reintentar}
                            className="ml-auto shrink-0 font-medium underline"
                        >
                            Reintentar
                        </button>
                    )}
                </div>
                {errores.length > 0 && !disabled && (
                    <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                        {errores.map((error) => (
                            <button
                                key={error.inicio}
                                type="button"
                                onClick={() => abrirSugerencias(error)}
                                aria-label={`Revisar ${error.palabra}`}
                                aria-pressed={seleccionada?.inicio === error.inicio}
                                className={`shrink-0 rounded-md border px-2 py-1 text-[13px] ${seleccionada?.inicio === error.inicio ? 'border-red-300 bg-red-100 text-red-800' : 'border-red-100 bg-red-50 text-red-700 hover:bg-red-100'}`}
                            >
                                {error.palabra}
                            </button>
                        ))}
                    </div>
                )}
                {seleccionada && !disabled && (
                    <section
                        aria-label={`Sugerencias para ${seleccionada.palabra}`}
                        className="mt-2 max-h-32 overflow-y-auto rounded-lg border border-blue-100 bg-[#f8faff] p-3"
                    >
                        <div className="mb-2 flex items-center justify-between gap-3">
                            <p className="text-[13px] font-medium text-tinta">
                                Sugerencias para «{seleccionada.palabra}»
                            </p>
                            <button
                                type="button"
                                aria-label="Cerrar sugerencias"
                                onClick={() => setSeleccion(null)}
                                className="rounded p-1 text-secundario hover:bg-blue-100"
                            >
                                <X size={15} />
                            </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {opciones === null ? (
                                <span role="status" className="text-[13px] text-secundario">
                                    Buscando sugerencias...
                                </span>
                            ) : opciones.length ? (
                                opciones.map((opcion) => (
                                    <button
                                        key={opcion}
                                        type="button"
                                        onClick={() => corregir(opcion)}
                                        className="rounded-md border border-blue-100 bg-white px-2.5 py-1.5 text-[13px] font-medium text-primario hover:bg-suave"
                                    >
                                        {opcion}
                                    </button>
                                ))
                            ) : (
                                <span className="text-[13px] text-secundario">
                                    Sin sugerencias. Puedes editarla directamente.
                                </span>
                            )}
                            <button
                                type="button"
                                onClick={() => {
                                    ignorar(seleccionada.palabra)
                                    setSeleccion(null)
                                }}
                                className="ml-auto rounded px-2 py-1.5 text-[13px] text-secundario hover:bg-white"
                            >
                                Omitir palabra
                            </button>
                        </div>
                    </section>
                )}
            </div>
        </div>
    )
}

export default EditorMensaje
