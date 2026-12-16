import { useState } from 'react'
import { MessageCircle, NotebookPen, Phone, X } from 'lucide-react'
import Avatar from './Avatar.jsx'
import BotonIcono from './BotonIcono.jsx'
import useConversaciones from '../hooks/useConversaciones.jsx'

function FichaCandidato({ conversacion, cerrar }) {
    const { guardarNota: persistirNota, ocupado } = useConversaciones()
    const [nota, establecerNota] = useState(conversacion.nota || '')
    const [guardada, establecerGuardada] = useState(false)
    const nombre = conversacion.nombreWhatsApp?.trim() || 'Sin nombre de perfil'
    const telefono = conversacion.telefono
        ? `+${conversacion.telefono.replace(/^\+/, '')}`
        : 'No disponible'

    const guardarNota = async (evento) => {
        evento.preventDefault()
        const resultado = await persistirNota(conversacion.id, nota)
        establecerGuardada(resultado.success)
    }

    return (
        <aside
            aria-label="Contacto y notas"
            className="flex h-full flex-col overflow-y-auto border-l border-borde bg-[#fcfdff]"
        >
            <header className="flex h-[74px] shrink-0 items-center justify-between gap-3 border-b border-borde px-5">
                <h2 className="text-sm font-semibold">Contacto y notas</h2>
                <BotonIcono icono={X} etiqueta="Cerrar ficha" onClick={cerrar} />
            </header>
            <div className="space-y-6 px-5 py-6">
                <section
                    aria-label="Datos de WhatsApp"
                    className="rounded-2xl border border-borde bg-white p-4"
                >
                    <div className="flex items-center gap-3">
                        <Avatar nombre={nombre} identificador={conversacion.id} grande />
                        <div className="min-w-0">
                            <h3 className="break-words text-sm font-semibold">{nombre}</h3>
                            <p className="mt-1 flex items-center gap-1.5 text-[12px] text-secundario">
                                <MessageCircle size={12} aria-hidden="true" />
                                Perfil de WhatsApp
                            </p>
                        </div>
                    </div>
                    <dl className="mt-4 border-t border-borde pt-4">
                        <dt className="flex items-center gap-2 text-[12px] text-secundario">
                            <Phone size={13} aria-hidden="true" />
                            Número de WhatsApp
                        </dt>
                        <dd className="mt-2 break-all text-[13px] font-medium tabular-nums">
                            {telefono}
                        </dd>
                    </dl>
                </section>
                {conversacion.constancia && (
                    <section
                        aria-label="Solicitud de constancia"
                        className="space-y-3 rounded-2xl border border-borde bg-white p-4"
                    >
                        <h3 className="font-semibold">Solicitud de constancia</h3>
                        <dl className="space-y-3 text-[13px]">
                            {[
                                ['Folio', conversacion.constancia.folio],
                                ['Número de nómina', conversacion.constancia.numeroNomina],
                                ['Nombre completo', conversacion.constancia.nombre],
                                ['Tipo', conversacion.constancia.tipo],
                            ].map(([etiqueta, valor]) => (
                                <div key={etiqueta}>
                                    <dt className="text-[12px] text-secundario">{etiqueta}</dt>
                                    <dd className="mt-1 break-words">{valor}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="text-[12px] leading-5 text-secundario">
                            Entrega presencial al interesado en recepción de la empresa.
                        </p>
                    </section>
                )}
                <form onSubmit={guardarNota}>
                    <h3 className="flex items-center gap-2 text-[13px] font-semibold">
                        <NotebookPen size={15} className="text-primario" aria-hidden="true" />
                        Notas internas
                    </h3>
                    <p className="mt-2 text-[12px] leading-5 text-secundario">
                        Contexto y seguimiento para el equipo.
                    </p>
                    <label htmlFor={`nota-${conversacion.id}`} className="sr-only">
                        Notas internas del contacto
                    </label>
                    <textarea
                        id={`nota-${conversacion.id}`}
                        value={nota}
                        maxLength={2000}
                        rows={7}
                        disabled={ocupado || !conversacion.puedeGestionar}
                        onChange={(evento) => {
                            establecerNota(evento.target.value)
                            establecerGuardada(false)
                        }}
                        placeholder="Agrega una nota sobre esta conversación..."
                        className="campo mt-3 min-h-36 resize-y bg-white py-3 text-[13px] leading-6"
                    />
                    <div className="mt-2 flex items-center justify-between gap-2 text-[12px] text-secundario">
                        <span role="status">
                            {guardada
                                ? 'Nota guardada'
                                : !conversacion.puedeGestionar
                                  ? 'Solo lectura'
                                  : 'Solo visible para el equipo'}
                        </span>
                        <span className="shrink-0 tabular-nums">{nota.length}/2000</span>
                    </div>
                    <button
                        type="submit"
                        disabled={ocupado || !conversacion.puedeGestionar}
                        className="mt-4 w-full rounded-lg bg-primario px-4 py-2.5 text-[13px] font-medium text-white hover:bg-blue-700 disabled:opacity-40"
                    >
                        {ocupado ? 'Guardando…' : 'Guardar nota'}
                    </button>
                </form>
            </div>
        </aside>
    )
}

export default FichaCandidato
