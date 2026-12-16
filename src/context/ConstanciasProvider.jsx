import { createContext, useEffect, useState } from 'react'
import clienteAxios from '../config/clienteAxios.jsx'

const ConstanciasContext = createContext()
const autorizacion = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
})

const ConstanciasProvider = ({ children }) => {
    const [configuracion, establecerConfiguracion] = useState(null)
    const [error, establecerError] = useState('')
    const [aviso, establecerAviso] = useState('')
    const [ocupado, establecerOcupado] = useState(false)
    useEffect(() => {
        const controlador = new AbortController()
        clienteAxios
            .get('/constancias/configuracion', { ...autorizacion(), signal: controlador.signal })
            .then(({ data }) => {
                if (!controlador.signal.aborted) {
                    establecerConfiguracion(data)
                }
            })
            .catch((fallo) => {
                if (!controlador.signal.aborted) {
                    establecerError(
                        fallo.response?.data?.msg || 'No se pudo cargar la configuración',
                    )
                }
            })
        return () => controlador.abort()
    }, [])
    const guardar = async () => {
        if (!configuracion || ocupado) {
            return
        }
        establecerOcupado(true)
        establecerError('')
        establecerAviso('')
        try {
            const { data } = await clienteAxios.put(
                '/constancias/configuracion',
                {
                    responsableDiurnoId: configuracion.responsableDiurnoId,
                    responsableNocturnoId: configuracion.responsableNocturnoId,
                    habilitado: configuracion.habilitado,
                },
                autorizacion(),
            )
            establecerAviso(data.msg)
        } catch (fallo) {
            establecerError(
                fallo.response?.data?.msg ||
                    'No se pudo guardar la configuración. Intenta nuevamente',
            )
        } finally {
            establecerOcupado(false)
        }
    }
    return (
        <ConstanciasContext.Provider
            value={{ configuracion, establecerConfiguracion, error, aviso, ocupado, guardar }}
        >
            {children}
        </ConstanciasContext.Provider>
    )
}

export { ConstanciasProvider }
export default ConstanciasContext
