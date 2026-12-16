import { createContext, useCallback, useEffect, useState } from 'react'
import clienteAxios from '../config/clienteAxios.jsx'
import useAuth from '../hooks/useAuth.jsx'

const IncapacidadesContext = createContext()
const autorizacion = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
})

const IncapacidadesProvider = ({ children }) => {
    const { auth } = useAuth()
    const [acceso, establecerAcceso] = useState({ permitido: false, total: 0, cargando: true })
    const actualizarAcceso = useCallback(async () => {
        try {
            const { data } = await clienteAxios.get('/incapacidades/acceso', autorizacion())
            establecerAcceso({ ...data, cargando: false })
        } catch {
            establecerAcceso({ permitido: false, total: 0, cargando: false })
        }
    }, [])
    useEffect(() => {
        let activo = true
        const cargar = async () => {
            try {
                const { data } = await clienteAxios.get('/incapacidades/acceso', autorizacion())
                if (activo) {
                    establecerAcceso({ ...data, cargando: false })
                }
            } catch {
                if (activo) {
                    establecerAcceso({ permitido: false, total: 0, cargando: false })
                }
            }
        }
        cargar()
        const intervalo = window.setInterval(cargar, 30000)
        return () => {
            activo = false
            window.clearInterval(intervalo)
        }
    }, [auth.id])
    const listar = useCallback(async (pagina, signal) => {
        const { data } = await clienteAxios.get('/incapacidades', {
            ...autorizacion(),
            params: { pagina },
            signal,
        })
        return data
    }, [])
    const detalle = useCallback(async (id, signal) => {
        const { data } = await clienteAxios.get(`/incapacidades/${id}`, {
            ...autorizacion(),
            signal,
        })
        return data
    }, [])
    const fotografia = useCallback(async (id, signal) => {
        const { data } = await clienteAxios.get(`/incapacidades/${id}/fotografia`, {
            ...autorizacion(),
            responseType: 'blob',
            signal,
        })
        return data
    }, [])
    const configurar = useCallback(async (datos) => {
        const respuesta =
            datos === undefined
                ? await clienteAxios.get('/incapacidades/configuracion', autorizacion())
                : await clienteAxios.put('/incapacidades/configuracion', datos, autorizacion())
        return respuesta.data
    }, [])
    const guardar = useCallback(async (id, datos) => {
        const { data } = await clienteAxios.patch(`/incapacidades/${id}`, datos, autorizacion())
        return data
    }, [])
    return (
        <IncapacidadesContext.Provider
            value={{ acceso, actualizarAcceso, listar, detalle, fotografia, configurar, guardar }}
        >
            {children}
        </IncapacidadesContext.Provider>
    )
}

export { IncapacidadesProvider }
export default IncapacidadesContext
