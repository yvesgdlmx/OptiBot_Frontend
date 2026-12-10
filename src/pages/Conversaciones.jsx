import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import useConversaciones from '../hooks/useConversaciones.jsx'
import ListaConversaciones from '../components/ListaConversaciones.jsx'
import ChatConversacion from '../components/ChatConversacion.jsx'
import FichaCandidato from '../components/FichaCandidato.jsx'
import BienvenidaConversaciones from '../components/BienvenidaConversaciones.jsx'

function Conversaciones() {
    const { id } = useParams()
    const navegar = useNavigate()
    const { search } = useLocation()
    const contexto = useConversaciones()
    const { seleccionada, errorDetalle, errorLectura } = contexto
    const [mostrarFicha, establecerMostrarFicha] = useState(null)

    return (
        <main className="flex h-full min-h-0 min-w-0 overflow-hidden">
            <div
                className={`h-full min-h-0 w-full shrink-0 lg:w-[280px] xl:w-[300px] ${id ? 'hidden lg:block' : ''}`}
            >
                <ListaConversaciones {...contexto} seleccionada={seleccionada?.id} />
            </div>
            <div
                className={`flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${!id ? 'hidden lg:flex' : ''}`}
            >
                {id && errorLectura && (
                    <p
                        role="status"
                        className="border-b border-amber-100 bg-amber-50 px-4 py-3 text-[13px] text-amber-800"
                    >
                        {errorLectura}
                    </p>
                )}
                {id && errorDetalle && (
                    <p
                        role="alert"
                        className="border-b border-red-100 bg-red-50 p-3 text-[13px] text-red-700"
                    >
                        {errorDetalle}
                        <button
                            type="button"
                            onClick={contexto.actualizar}
                            className="ml-3 underline"
                        >
                            Actualizar
                        </button>
                    </p>
                )}
                {!id ? (
                    <BienvenidaConversaciones />
                ) : seleccionada ? (
                    <div className="min-h-0 flex-1">
                        <ChatConversacion
                            key={seleccionada.id}
                            conversacion={seleccionada}
                            abrirFicha={() => establecerMostrarFicha(true)}
                            volver={() => navegar(`/panel/conversaciones${search}`)}
                        />
                    </div>
                ) : (
                    <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-[#f8faff] p-8 text-center text-sm text-secundario">
                        <p>
                            {errorDetalle
                                ? 'Esta conversación no está disponible.'
                                : 'Cargando conversación...'}
                        </p>
                        {id && (
                            <button
                                type="button"
                                onClick={() => navegar(`/panel/conversaciones${search}`)}
                                className="text-primario"
                            >
                                Volver a la bandeja
                            </button>
                        )}
                    </div>
                )}
            </div>
            {seleccionada && mostrarFicha !== false && (
                <div
                    className={`fixed inset-y-0 right-0 z-20 w-[min(300px,100vw)] shadow-[-8px_0_30px_#17336512] 2xl:static 2xl:w-[270px] 2xl:shrink-0 2xl:shadow-none ${mostrarFicha === null ? 'hidden 2xl:block' : ''}`}
                >
                    <FichaCandidato
                        key={seleccionada.id}
                        conversacion={seleccionada}
                        cerrar={() => establecerMostrarFicha(false)}
                    />
                </div>
            )}
        </main>
    )
}

export default Conversaciones
