import { createContext, useEffect, useState } from 'react'
import clienteAxios from '../config/clienteAxios.jsx'

const AuthContext = createContext()

const AuthProvider = ({ children }) => {
    const [auth, setAuth] = useState({})
    const [cargando, setCargando] = useState(true)

    useEffect(() => {
        const controlador = new AbortController()
        const interceptor = clienteAxios.interceptors.response.use(
            (respuesta) => respuesta,
            (error) => {
                if (error.response?.status === 401 && error.config?.url !== '/usuarios/login') {
                    localStorage.removeItem('token')
                    setAuth({})
                }
                return Promise.reject(error)
            },
        )

        const autenticarUsuario = async () => {
            const token = localStorage.getItem('token')

            try {
                if (!token) {
                    return
                }

                const config = {
                    headers: { Authorization: `Bearer ${token}` },
                    signal: controlador.signal,
                }
                const { data } = await clienteAxios.get('/usuarios/perfil', config)
                setAuth(data)
            } catch (error) {
                if (error.code !== 'ERR_CANCELED') {
                    setAuth({})
                }
            } finally {
                if (!controlador.signal.aborted) {
                    setCargando(false)
                }
            }
        }

        autenticarUsuario()

        const sincronizarSesion = (evento) => {
            if (evento.key === 'token' && !evento.newValue) {
                setAuth({})
            }
        }
        window.addEventListener('storage', sincronizarSesion)

        return () => {
            controlador.abort()
            clienteAxios.interceptors.response.eject(interceptor)
            window.removeEventListener('storage', sincronizarSesion)
        }
    }, [])

    const cerrarSesionAuth = async () => {
        const token = localStorage.getItem('token')
        const config = { headers: { Authorization: `Bearer ${token}` } }
        // No dar por cerrada la sesion del servidor si falla la peticion.
        await clienteAxios.post('/usuarios/cerrar-sesion', {}, config)
        localStorage.removeItem('token')
        setAuth({})
    }

    return (
        <AuthContext.Provider value={{ auth, setAuth, cargando, cerrarSesionAuth }}>
            {children}
        </AuthContext.Provider>
    )
}

export { AuthProvider }
export default AuthContext
