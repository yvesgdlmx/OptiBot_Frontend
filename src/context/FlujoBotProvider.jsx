import { createContext, useEffect, useRef, useState } from 'react'
import clienteAxios from '../config/clienteAxios.jsx'

const FlujoBotContext = createContext()
const autorizacion = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
})

const FlujoBotProvider = ({ children }) => {
    const [datos, setDatos] = useState(null)
    const [borrador, setBorrador] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [ocupado, setOcupado] = useState(false)
    const [error, setError] = useState('')
    const [aviso, setAviso] = useState('')
    const [revisionCarga, setRevisionCarga] = useState(0)
    const [simulacion, setSimulacion] = useState(null)
    const [probando, setProbando] = useState(false)
    const operacion = useRef(false)
    const controlador = useRef(null)

    useEffect(() => {
        const carga = new AbortController()
        const obtener = async () => {
            setCargando(true)
            setError('')
            try {
                const { data } = await clienteAxios.get('/flujo-bot', {
                    ...autorizacion(),
                    signal: carga.signal,
                })
                if (!carga.signal.aborted) {
                    setDatos(data)
                    setBorrador(data.configuracion)
                    setSimulacion(null)
                }
            } catch (error) {
                if (!carga.signal.aborted) {
                    setError(error.response?.data?.msg || 'No se pudo cargar el flujo')
                }
            } finally {
                if (!carga.signal.aborted) {
                    setCargando(false)
                }
            }
        }
        obtener()
        return () => {
            carga.abort()
            controlador.current?.abort()
        }
    }, [revisionCarga])

    const ejecutar = async (tipo, mensaje) => {
        if (operacion.current || !borrador) {
            return
        }
        operacion.current = true
        const solicitud = new AbortController()
        controlador.current = solicitud
        setError('')
        setAviso('')
        if (tipo === 'simular') {
            setProbando(true)
        } else {
            setOcupado(true)
        }
        try {
            const config = { ...autorizacion(), signal: solicitud.signal }
            let resultado
            if (tipo === 'guardar') {
                resultado = await clienteAxios.put(
                    '/flujo-bot',
                    { revision: datos.revision, configuracion: borrador },
                    config,
                )
            } else if (tipo === 'publicar') {
                resultado = await clienteAxios.post(
                    '/flujo-bot/publicar',
                    { revision: datos.revision },
                    config,
                )
            } else {
                resultado = await clienteAxios.post(
                    '/flujo-bot/simular',
                    {
                        configuracion: borrador,
                        mensaje,
                        sesion: mensaje === 'MENÚ' ? null : simulacion?.sesion,
                    },
                    config,
                )
            }
            if (!solicitud.signal.aborted) {
                if (tipo === 'simular') {
                    setSimulacion(resultado.data)
                } else {
                    setDatos(resultado.data)
                    setBorrador(resultado.data.configuracion)
                    setAviso(
                        tipo === 'guardar'
                            ? 'Borrador guardado. El bot continúa con la versión publicada.'
                            : 'Cambios publicados. El bot usará esta versión en los siguientes mensajes.',
                    )
                }
            }
        } catch (error) {
            if (!solicitud.signal.aborted) {
                setError(error.response?.data?.msg || 'No se pudo completar la operación')
            }
        } finally {
            operacion.current = false
            if (!solicitud.signal.aborted) {
                setOcupado(false)
                setProbando(false)
            }
        }
    }

    const modificarNodo = (codigo, cambios) => {
        setAviso('')
        setBorrador((anterior) => ({
            ...anterior,
            nodos: anterior.nodos.map((nodo) =>
                nodo.codigo === codigo ? { ...nodo, ...cambios } : nodo,
            ),
        }))
    }

    return (
        <FlujoBotContext.Provider
            value={{
                datos,
                borrador,
                setBorrador,
                cargando,
                ocupado,
                error,
                aviso,
                modificarNodo,
                simulacion,
                probando,
                guardar: () => ejecutar('guardar'),
                publicar: () => ejecutar('publicar'),
                probar: (mensaje) => ejecutar('simular', mensaje),
                recargar: () => setRevisionCarga((valor) => valor + 1),
            }}
        >
            {children}
        </FlujoBotContext.Provider>
    )
}

export { FlujoBotProvider }
export default FlujoBotContext
