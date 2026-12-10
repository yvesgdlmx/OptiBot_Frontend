import { useEffect, useRef, useState } from 'react'
import { ShieldCheck, X } from 'lucide-react'
import useEliminaciones from '../hooks/useEliminaciones.jsx'

function SolicitarEliminacion({ conversacion, cerrar }) {
    const { solicitar, guardando } = useEliminaciones()
    const [motivo, setMotivo] = useState('')
    const [error, setError] = useState('')
    const [enviada, setEnviada] = useState(false)
    const dialogo = useRef(null)
    useEffect(() => {
        const elemento = dialogo.current
        elemento.showModal()
        return () => elemento.close()
    }, [])

    const enviar = async (evento) => {
        evento.preventDefault()
        setError('')
        const resultado = await solicitar(conversacion.id, motivo)
        if (resultado.success) {
            setEnviada(true)
        } else {
            setError(resultado.msg)
        }
    }

    return (
        <dialog
            ref={dialogo}
            aria-labelledby="titulo-solicitud"
            onCancel={(evento) => {
                evento.preventDefault()
                if (!guardando) {
                    cerrar()
                }
            }}
            className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%_-_2rem)] max-w-[540px] overflow-y-auto rounded-2xl border border-borde bg-white p-0 text-tinta shadow-2xl backdrop:bg-slate-900/30 backdrop:backdrop-blur-sm"
        >
            <header className="flex items-center justify-between gap-4 border-b border-borde px-6 py-5">
                <h2 id="titulo-solicitud" className="text-lg font-semibold">
                    Autorizar eliminación definitiva
                </h2>
                <button
                    type="button"
                    onClick={cerrar}
                    disabled={guardando}
                    aria-label="Cerrar solicitud"
                    className="rounded-lg p-2 text-secundario hover:bg-suave disabled:opacity-40"
                >
                    <X size={20} />
                </button>
            </header>
            {enviada ? (
                <div className="space-y-4 p-6">
                    <ShieldCheck size={32} className="text-primario" />
                    <h3 className="text-base font-semibold">Solicitud enviada al programador</h3>
                    <p className="text-sm leading-6 text-secundario">
                        Tu autorización quedó registrada. La conversación seguirá disponible hasta
                        que el programador revise y ejecute la eliminación.
                    </p>
                    <button
                        type="button"
                        onClick={cerrar}
                        className="rounded-lg bg-primario px-5 py-2.5 text-sm font-medium text-white"
                    >
                        Entendido
                    </button>
                </div>
            ) : (
                <form onSubmit={enviar} className="space-y-5 p-6">
                    <div className="rounded-xl bg-suave p-4">
                        <p className="text-sm font-semibold">{conversacion.nombre}</p>
                        <p className="mt-1 text-sm text-secundario">{conversacion.telefono}</p>
                    </div>
                    <p className="text-sm leading-6 text-secundario">
                        Al enviar, autorizas al programador a borrar definitivamente este chat, sus
                        mensajes, notas, lecturas, estado del bot y postulaciones. No se podrán
                        restaurar. Si el contacto no tiene otros chats, también se borrará.
                    </p>
                    <div>
                        <label
                            htmlFor="motivo-eliminacion"
                            className="mb-2 block text-sm font-medium"
                        >
                            Motivo de la solicitud
                        </label>
                        <textarea
                            id="motivo-eliminacion"
                            value={motivo}
                            onChange={(evento) => setMotivo(evento.target.value)}
                            required
                            minLength={5}
                            maxLength={1000}
                            disabled={guardando}
                            rows={4}
                            placeholder="Explica por qué debe retirarse esta conversación..."
                            className="campo resize-y py-3"
                        />
                    </div>
                    {error && (
                        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}
                    <div className="flex justify-end gap-3 border-t border-borde pt-4">
                        <button
                            type="button"
                            onClick={cerrar}
                            disabled={guardando}
                            className="rounded-lg border border-borde px-4 py-2.5 text-sm disabled:opacity-40"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={guardando || motivo.trim().length < 5}
                            className="rounded-lg bg-primario px-4 py-2.5 text-sm font-medium text-white disabled:opacity-40"
                        >
                            {guardando ? 'Enviando...' : 'Autorizar borrado definitivo'}
                        </button>
                    </div>
                </form>
            )}
        </dialog>
    )
}

export default SolicitarEliminacion
