import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.jsx'
import { obtenerRutaInicio } from '../helpers/permisos.js'

function RoleProtectedRoute({ allowedRoles, children }) {
    const { auth } = useAuth()

    return allowedRoles.includes(auth.rol) ? (
        children
    ) : (
        <Navigate to={obtenerRutaInicio(auth.rol)} replace />
    )
}

export default RoleProtectedRoute
