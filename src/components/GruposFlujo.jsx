import { useEffect, useRef, useState } from 'react'
import { FolderPlus, X } from 'lucide-react'

function GruposFlujo({ grupos, crear, renombrar, cerrar, ocupado }) {
    const [error, setError] = useState('')
    const dialogo = useRef(null)
    useEffect(() => {
        const anterior = document.activeElement
        const elemento = dialogo.current
        elemento.showModal()
        return () => {
            elemento.close()
            anterior?.focus()
        }
    }, [])
    const ejecutar = (accion) => {
        setError('')
        try {
            accion()
        } catch (error) {
            setError(error.message)
        }
    }
    return (
        <dialog
            ref={dialogo}
            onCancel={cerrar}
            aria-labelledby="titulo-grupos-flujo"
            className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-borde bg-white p-5 text-tinta shadow-xl backdrop:bg-slate-900/30"
        >
            <div className="mb-5 flex items-center justify-between gap-3">
                <h2 id="titulo-grupos-flujo" className="text-base font-semibold">
                    Grupos y columnas
                </h2>
                <button
                    type="button"
                    onClick={cerrar}
                    aria-label="Cerrar grupos"
                    className="rounded-lg p-2 text-secundario hover:bg-suave"
                >
                    <X size={18} />
                </button>
            </div>
            <p className="mb-4 text-[13px] leading-5 text-secundario">
                Cada grupo tiene una columna con su nombre. Los cambios se conservan al guardar el
                borrador.
            </p>
            {error && (
                <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-[13px] text-red-700">
                    {error}
                </p>
            )}
            <fieldset disabled={ocupado} className="space-y-3">
                {grupos.map((grupo) => (
                    <form
                        key={grupo.nombre}
                        onSubmit={(evento) => {
                            evento.preventDefault()
                            const nombre = new FormData(evento.currentTarget).get('nombre')
                            ejecutar(() => renombrar(grupo.nombre, nombre))
                        }}
                        className="flex items-end gap-2 rounded-xl border border-borde p-3"
                    >
                        <label className="min-w-0 flex-1 text-[12px] font-medium text-secundario">
                            Columna {grupo.columna + 1}
                            <input
                                name="nombre"
                                aria-label={`Nombre del grupo ${grupo.nombre}`}
                                defaultValue={grupo.nombre}
                                required
                                maxLength={50}
                                className="mt-1 w-full rounded-lg border border-borde px-3 py-2 text-sm text-tinta outline-none focus:border-primario"
                            />
                        </label>
                        <button
                            type="submit"
                            className="rounded-lg border border-blue-100 px-3 py-2 text-[13px] font-medium text-primario hover:bg-blue-50"
                        >
                            Renombrar
                        </button>
                    </form>
                ))}
                <form
                    onSubmit={(evento) => {
                        evento.preventDefault()
                        const formulario = evento.currentTarget
                        ejecutar(() => {
                            crear(new FormData(formulario).get('nombre'))
                            formulario.reset()
                        })
                    }}
                    className="mt-5 space-y-3 rounded-xl bg-blue-50/60 p-4"
                >
                    <label className="block text-[13px] font-medium">
                        Nuevo grupo
                        <input
                            name="nombre"
                            aria-label="Nombre del nuevo grupo"
                            placeholder="Por ejemplo, Seguimiento"
                            required
                            maxLength={50}
                            className="mt-2 w-full rounded-lg border border-borde bg-white px-3 py-2.5 text-sm outline-none focus:border-primario"
                        />
                    </label>
                    <button
                        type="submit"
                        className="flex items-center gap-2 rounded-lg bg-primario px-4 py-2.5 text-[13px] font-medium text-white"
                    >
                        <FolderPlus size={16} />
                        Crear grupo
                    </button>
                </form>
            </fieldset>
        </dialog>
    )
}

export default GruposFlujo
