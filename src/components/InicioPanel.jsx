import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.jsx'
import { obtenerRutaInicio } from '../helpers/permisos.js'

function InicioPanel() {
    const { auth } = useAuth()
    return <Navigate to={obtenerRutaInicio(auth.rol)} replace />
}

export default InicioPanel
