import { Navigate, Outlet } from 'react-router-dom'
import useAuth from '../hooks/useAuth.jsx'
import { obtenerRutaInicio } from '../helpers/permisos.js'

function AuthLayout() {
    const { auth, cargando } = useAuth()

    if (cargando) {
        return (
            <p role="status" className="p-8 text-center text-sm text-secundario">
                Comprobando sesión...
            </p>
        )
    }

    return auth.id ? <Navigate to={obtenerRutaInicio(auth.rol)} replace /> : <Outlet />
}

export default AuthLayout
