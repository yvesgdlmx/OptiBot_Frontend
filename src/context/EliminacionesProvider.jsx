import { createContext, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import clienteAxios from '../config/clienteAxios.jsx'
import useAuth from '../hooks/useAuth.jsx'

const EliminacionesContext = createContext()
const configAuth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })

const EliminacionesProvider = ({ children }) => {
    const { auth } = useAuth()
    const enSolicitudes = useLocation().pathname === '/panel/eliminaciones'
    const [solicitudes, setSolicitudes] = useState([])
    const [estado, setEstado] = useState('pendiente')
    const [pagina, setPagina] = useState(1)
    const [total, setTotal] = useState(0)
    const [hayMas, setHayMas] = useState(false)
    const [cargando, setCargando] = useState(false)
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')
    const [aviso, setAviso] = useState('')
    const [revision, setRevision] = useState(0)
    const ocupado = useRef(false)

    useEffect(() => {
        if (!enSolicitudes || !['admin', 'programador'].includes(auth.rol)) {
            return
        }
        const controlador = new AbortController()
        let consultando = false
        const consultar = async () => {
            if (consultando || ocupado.current) {
                return
            }
            consultando = true
            setCargando(true)
            try {
                const { data } = await clienteAxios.get('/eliminaciones', {
                    ...configAuth(),
                    signal: controlador.signal,
                    params: { estado, pagina },
                })
                if (!controlador.signal.aborted) {
                    setSolicitudes(data.solicitudes)
                    setTotal(data.total)
                    setHayMas(data.hayMas)
                    setError('')
                }
            } catch (error) {
                if (error.code !== 'ERR_CANCELED') {
                    setError(error.response?.data?.msg || 'No se pudieron cargar las solicitudes')
                }
            } finally {
                consultando = false
                if (!controlador.signal.aborted) {
                    setCargando(false)
                }
            }
        }
        consultar()
        const intervalo = setInterval(consultar, 15000)
        return () => {
            controlador.abort()
            clearInterval(intervalo)
        }
    }, [enSolicitudes, auth.rol, estado, pagina, revision])

    const guardar = async (ruta, datos, metodo) => {
        if (ocupado.current) {
            return { success: false, msg: 'Espera a que termine la operación' }
        }
        ocupado.current = true
        setGuardando(true)
        setAviso('')
        try {
            const { data } = await clienteAxios[metodo](ruta, datos, configAuth())
            setAviso(data.msg)
            setRevision((valor) => valor + 1)
            return { success: true, msg: data.msg }
        } catch (error) {
            return {
                success: false,
                msg:
                    error.response?.data?.msg ||
                    'No se pudo confirmar la operación. Actualiza la lista antes de reintentar',
            }
        } finally {
            ocupado.current = false
            setGuardando(false)
        }
    }

    const filtrar = (valor) => {
        setEstado(valor)
        setPagina(1)
    }

    return (
        <EliminacionesContext.Provider
            value={{
                solicitudes,
                estado,
                filtrar,
                pagina,
                setPagina,
                total,
                hayMas,
                cargando,
                guardando,
                error,
                aviso,
                actualizar: () => setRevision((valor) => valor + 1),
                solicitar: (conversacionId, motivo) =>
                    guardar(
                        '/eliminaciones',
                        { conversacionId, motivo, tipo: 'definitiva' },
                        'post',
                    ),
                resolver: (id, accion, motivo, confirmacion) =>
                    guardar(`/eliminaciones/${id}`, { accion, motivo, confirmacion }, 'put'),
            }}
        >
            {children}
        </EliminacionesContext.Provider>
    )
}

export { EliminacionesProvider }
export default EliminacionesContext
