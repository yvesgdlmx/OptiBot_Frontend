import { useState } from 'react'
import {
    BriefcaseBusiness,
    CalendarDays,
    ChevronDown,
    MapPin,
    NotebookPen,
    UserRound,
    X,
} from 'lucide-react'
import Avatar from './Avatar.jsx'
import BotonIcono from './BotonIcono.jsx'
import useConversaciones from '../hooks/useConversaciones.jsx'

function FichaCandidato({ conversacion, cerrar }) {
    const { guardarNota: persistirNota, ocupado } = useConversaciones()
    const [pestana, establecerPestana] = useState('informacion')
    const [nota, establecerNota] = useState(conversacion.nota)
    const [guardada, establecerGuardada] = useState(false)

    const guardarNota = async (evento) => {
        evento.preventDefault()
        const resultado = await persistirNota(conversacion.id, nota)
        establecerGuardada(resultado.success)
    }

    return (
        <aside
            aria-label="Ficha del candidato"
            className="flex h-full flex-col overflow-y-auto border-l border-borde bg-[#fcfdff]"
        >
            <div className="flex h-[74px] shrink-0 items-center gap-4 border-b border-borde px-4">
                {['informacion', 'notas'].map((valor) => (
                    <button
                        key={valor}
                        type="button"
                        onClick={() => establecerPestana(valor)}
                        className={`relative h-full text-[13px] ${pestana === valor ? 'border-b-2 border-primario font-medium text-primario' : 'text-secundario'}`}
                    >
                        {valor === 'informacion' ? 'Información' : 'Notas'}
                    </button>
                ))}
                <BotonIcono
                    icono={X}
                    etiqueta="Cerrar ficha"
                    onClick={cerrar}
                    className="ml-auto"
                />
            </div>
            <div className="px-5 py-6">
                <div className="mb-6 flex items-center gap-3">
                    <Avatar nombre={conversacion.nombre} identificador={conversacion.id} grande />
                    <div>
                        <h2 className="text-sm font-semibold">{conversacion.nombre}</h2>
                        <p className="mt-1 text-[13px] text-secundario">Candidato · WhatsApp</p>
                    </div>
                </div>
                {pestana === 'informacion' && (
                    <>
                        <h3 className="titulo-ficha">
                            Acerca del candidato <ChevronDown size={12} />
                        </h3>
                        <dl className="space-y-5 py-5">
                            <div>
                                <dt className="etiqueta-ficha">
                                    <MapPin size={13} />
                                    Ubicación
                                </dt>
                                <dd className="mt-1.5 text-[13px]">{conversacion.ciudad}</dd>
                            </div>
                            <div>
                                <dt className="etiqueta-ficha">
                                    <BriefcaseBusiness size={13} />
                                    Vacante de interés
                                </dt>
                                <dd className="mt-2">
                                    <span className="rounded-md bg-suave px-2 py-1 text-[13px] font-medium text-primario">
                                        {conversacion.vacante}
                                    </span>
                                </dd>
                            </div>
                            <div>
                                <dt className="etiqueta-ficha">
                                    <CalendarDays size={13} />
                                    Disponibilidad
                                </dt>
                                <dd className="mt-1.5 text-[13px]">
                                    {conversacion.disponibilidad}
                                </dd>
                            </div>
                        </dl>
                        <h3 className="titulo-ficha">
                            Asignación <ChevronDown size={12} />
                        </h3>
                        <dl className="space-y-4 py-5 text-[13px]">
                            <div className="flex justify-between gap-2">
                                <dt className="text-secundario">Responsable</dt>
                                <dd className="flex items-center gap-1 text-tinta">
                                    <UserRound size={12} />
                                    {conversacion.responsable || 'Sin asignar'}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-secundario">Equipo</dt>
                                <dd>Reclutamiento</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-secundario">Atención</dt>
                                <dd>
                                    {conversacion.estado === 'resuelta'
                                        ? 'Resuelta'
                                        : conversacion.estado === 'mia'
                                          ? 'Humana'
                                          : conversacion.modo === 'bot'
                                            ? 'Bot'
                                            : 'Pendiente'}
                                </dd>
                            </div>
                        </dl>
                        <h3 className="titulo-ficha">
                            Postulación <ChevronDown size={12} />
                        </h3>
                        <dl className="space-y-4 py-5">
                            {conversacion.postulacion && (
                                <div>
                                    <dt className="text-[13px] text-secundario">
                                        Registro recibido
                                    </dt>
                                    <dd className="mt-1.5 text-[13px]">
                                        Postulación #{conversacion.postulacion.id} · Pendiente de
                                        revisión
                                    </dd>
                                </div>
                            )}
                            <div>
                                <dt className="text-[13px] text-secundario">Etapa actual</dt>
                                <dd className="mt-1.5 text-[13px]">{conversacion.paso}</dd>
                            </div>
                            <div>
                                <dt className="text-[13px] text-secundario">Experiencia</dt>
                                <dd className="mt-1.5 text-[13px] leading-5">
                                    {conversacion.experiencia}
                                </dd>
                            </div>
                        </dl>
                    </>
                )}
                <form onSubmit={guardarNota}>
                    <h3 className="titulo-ficha">
                        <span className="flex items-center gap-1.5">
                            <NotebookPen size={12} />
                            Nota interna
                        </span>
                    </h3>
                    <label htmlFor={`nota-${conversacion.id}`} className="sr-only">
                        Nota interna del candidato
                    </label>
                    <textarea
                        id={`nota-${conversacion.id}`}
                        value={nota}
                        maxLength={2000}
                        disabled={ocupado || !conversacion.puedeGestionar}
                        onChange={(evento) => {
                            establecerNota(evento.target.value)
                            establecerGuardada(false)
                        }}
                        placeholder="Agrega contexto para tu equipo..."
                        className="campo mt-3 min-h-24 resize-y bg-white py-3 text-[13px]"
                    />
                    <div className="mt-2 flex items-center justify-between gap-2">
                        <span role="status" className="text-[13px] text-secundario">
                            {guardada ? 'Nota guardada' : 'Nota interna del equipo'}
                        </span>
                        <button
                            type="submit"
                            disabled={ocupado || !conversacion.puedeGestionar}
                            className="rounded-md border border-borde bg-white px-2.5 py-1.5 text-[13px] font-medium hover:bg-suave"
                        >
                            Guardar
                        </button>
                    </div>
                </form>
            </div>
        </aside>
    )
}

export default FichaCandidato
