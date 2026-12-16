import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.jsx'
import PanelLayout from './PanelLayout.jsx'
import { ConversacionesProvider } from '../context/ConversacionesProvider.jsx'
import { EliminacionesProvider } from '../context/EliminacionesProvider.jsx'
import { IncapacidadesProvider } from '../context/IncapacidadesProvider.jsx'

function LayoutProtegido() {
    const { auth, cargando } = useAuth()

    if (cargando) {
        return (
            <p role="status" className="p-8 text-center text-sm text-secundario">
                Comprobando sesión...
            </p>
        )
    }

    return auth.id ? (
        <ConversacionesProvider>
            <EliminacionesProvider>
                <IncapacidadesProvider>
                    <PanelLayout />
                </IncapacidadesProvider>
            </EliminacionesProvider>
        </ConversacionesProvider>
    ) : (
        <Navigate to="/login" replace />
    )
}

export default LayoutProtegido
