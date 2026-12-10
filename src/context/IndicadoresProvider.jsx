import { createContext, useEffect, useState } from 'react'
import clienteAxios from '../config/clienteAxios.jsx'

const IndicadoresContext = createContext()

const obtenerFechasIniciales = () => {
    const mes = new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 7)
    return { mes, usuarioId: '' }
}

const IndicadoresProvider = ({ children }) => {
    const [filtros, setFiltros] = useState(obtenerFechasIniciales)
    const [datos, setDatos] = useState(null)
    const [usuarios, setUsuarios] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [actualizacion, setActualizacion] = useState(0)

    useEffect(() => {
        const controlador = new AbortController()
        const obtenerIndicadores = async () => {
            setCargando(true)
            setError('')
            setDatos(null)
            try {
                const { data } = await clienteAxios.get('/indicadores', {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                    params: filtros,
                    signal: controlador.signal,
                })
                if (!controlador.signal.aborted) {
                    setDatos(data)
                    setUsuarios(data.usuarios)
                }
            } catch (error) {
                if (!controlador.signal.aborted) {
                    setError(error.response?.data?.msg || 'No se pudieron cargar los indicadores')
                }
            } finally {
                if (!controlador.signal.aborted) {
                    setCargando(false)
                }
            }
        }
        obtenerIndicadores()
        return () => {
            controlador.abort()
        }
    }, [filtros, actualizacion])

    return (
        <IndicadoresContext.Provider
            value={{
                datos,
                usuarios,
                filtros,
                setFiltros,
                cargando,
                error,
                actualizar: () => setActualizacion((valor) => valor + 1),
            }}
        >
            {children}
        </IndicadoresContext.Provider>
    )
}

export { IndicadoresProvider }
export default IndicadoresContext
