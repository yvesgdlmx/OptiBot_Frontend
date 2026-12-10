import { createContext, useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useMatch, useSearchParams } from 'react-router-dom'
import clienteAxios from '../config/clienteAxios.jsx'
import useAuth from '../hooks/useAuth.jsx'
import { puedeAccederConversaciones } from '../helpers/permisos.js'

const ConversacionesContext = createContext()
const mensajeError = (error) =>
    error.response?.data?.msg || 'No se pudo conectar con el servidor. Intenta de nuevo'
const configAuth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })

const ConversacionesProvider = ({ children }) => {
    const { auth } = useAuth()
    const accesoConversaciones = puedeAccederConversaciones(auth.rol)
    const enConversaciones = useLocation().pathname.startsWith('/panel/conversaciones')
    const [conversaciones, setConversaciones] = useState([])
    const [detalle, setDetalle] = useState(null)
    const [conteos, setConteos] = useState({})
    const [busqueda, setBusqueda] = useState('')
    const [paginacion, setPaginacion] = useState({ filtro: 'todas', valor: 1 })
    const [hayMas, setHayMas] = useState(false)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [errorDetalle, setErrorDetalle] = useState('')
    const [errorLectura, setErrorLectura] = useState('')
    const [ocupado, setOcupado] = useState(false)
    const [actualizacion, setActualizacion] = useState(0)
    const [parametros] = useSearchParams()
    const ruta = useMatch('/panel/conversaciones/:id')
    const solicitado = parametros.get('estado')
    const filtro =
        auth.rol !== 'admin' && (!solicitado || solicitado === 'todas')
            ? 'sin_asignar'
            : solicitado || 'todas'
    const pagina = paginacion.filtro === filtro ? paginacion.valor : 1
    const idSeleccionado = ruta?.params.id || null
    const revision = useRef(0)
    const operando = useRef(false)
    const anterioresCargados = useRef(false)
    const lecturasConfirmadas = useRef(new Map())
    const lecturasEnCurso = useRef(new Set())

    useEffect(() => {
        if (!auth.id || !accesoConversaciones || !enConversaciones) {
            return
        }

        const controlador = new AbortController()
        let solicitando = false
        const obtenerConversaciones = async () => {
            if (solicitando || operando.current) {
                return
            }
            solicitando = true
            const version = revision.current

            try {
                const { data } = await clienteAxios.get('/conversaciones', {
                    ...configAuth(),
                    signal: controlador.signal,
                    params: { busqueda, estado: filtro, pagina },
                })
                if (!controlador.signal.aborted && version === revision.current) {
                    setConversaciones(
                        data.conversaciones.map((conversacion) => {
                            const limite = lecturasConfirmadas.current.get(conversacion.id) || '0'
                            return BigInt(limite) >= BigInt(conversacion.ultimoEntranteId || '0')
                                ? { ...conversacion, sinLeer: 0 }
                                : conversacion
                        }),
                    )
                    setConteos(data.conteos)
                    setHayMas(data.hayMas)
                    setError('')
                }
            } catch (error) {
                if (error.code !== 'ERR_CANCELED') {
                    setError(mensajeError(error))
                }
            } finally {
                solicitando = false
                if (!controlador.signal.aborted) {
                    setCargando(false)
                }
            }
        }

        const espera = setTimeout(obtenerConversaciones, 250)
        const intervalo = setInterval(obtenerConversaciones, 10000)
        return () => {
            clearTimeout(espera)
            clearInterval(intervalo)
            controlador.abort()
        }
    }, [auth.id, accesoConversaciones, busqueda, filtro, pagina, actualizacion, enConversaciones])

    useEffect(() => {
        if (!auth.id || !accesoConversaciones || !idSeleccionado || !enConversaciones) {
            return
        }

        const controlador = new AbortController()
        anterioresCargados.current = false
        let solicitando = false

        const obtenerConversacion = async () => {
            if (solicitando || operando.current) {
                return
            }
            solicitando = true
            const version = revision.current

            try {
                const { data } = await clienteAxios.get(`/conversaciones/${idSeleccionado}`, {
                    ...configAuth(),
                    signal: controlador.signal,
                })
                if (!controlador.signal.aborted && version === revision.current) {
                    setDetalle((anterior) => {
                        if (anterior?.id !== data.id || !anterioresCargados.current) {
                            return data
                        }
                        const mensajes = new Map(
                            anterior.mensajes.map((mensaje) => [mensaje.id, mensaje]),
                        )
                        data.mensajes.forEach((mensaje) => mensajes.set(mensaje.id, mensaje))
                        return {
                            ...data,
                            mensajes: [...mensajes.values()].sort(
                                (a, b) => Number(a.id) - Number(b.id),
                            ),
                            hayAnteriores: anterior.hayAnteriores,
                        }
                    })
                    setErrorDetalle('')
                }
            } catch (error) {
                if (error.code !== 'ERR_CANCELED') {
                    setErrorDetalle(mensajeError(error))
                    if (error.response?.status === 404) {
                        setDetalle(null)
                        setConversaciones((actuales) =>
                            actuales.filter((chat) => chat.id !== idSeleccionado),
                        )
                    }
                }
            } finally {
                solicitando = false
            }
        }

        obtenerConversacion()
        const intervalo = setInterval(obtenerConversacion, 5000)
        return () => {
            controlador.abort()
            clearInterval(intervalo)
        }
    }, [auth.id, accesoConversaciones, idSeleccionado, actualizacion, enConversaciones])

    const ejecutarAccion = async (ruta, datos, metodo = 'put') => {
        if (!accesoConversaciones || operando.current) {
            return { success: false }
        }
        operando.current = true
        revision.current++
        setOcupado(true)
        setErrorDetalle('')

        try {
            const { data } = await clienteAxios[metodo](ruta, datos, configAuth())
            setDetalle(data.conversacion || data)
            setActualizacion((valor) => valor + 1)
            return { success: true, data }
        } catch (error) {
            setErrorDetalle(mensajeError(error))
            return { success: false }
        } finally {
            operando.current = false
            setOcupado(false)
        }
    }

    const marcarLectura = useCallback(
        async (id, hastaMensajeId) => {
            if (!accesoConversaciones) {
                return
            }
            const limite = lecturasConfirmadas.current.get(id) || '0'
            if (lecturasEnCurso.current.has(id) || BigInt(limite) >= BigInt(hastaMensajeId)) {
                return
            }
            lecturasEnCurso.current.add(id)
            try {
                const { data } = await clienteAxios.put(
                    `/conversaciones/${id}/lectura`,
                    { hastaMensajeId },
                    configAuth(),
                )
                const confirmado = data.ultimoMensajeId
                lecturasConfirmadas.current.set(id, confirmado)
                setConversaciones((actuales) =>
                    actuales.map((conversacion) =>
                        conversacion.id === id &&
                        BigInt(confirmado) >= BigInt(conversacion.ultimoEntranteId || '0')
                            ? { ...conversacion, sinLeer: 0 }
                            : conversacion,
                    ),
                )
                setErrorLectura('')
            } catch {
                setErrorLectura(
                    'No se pudo guardar la lectura. Se volverá a intentar automáticamente.',
                )
            } finally {
                lecturasEnCurso.current.delete(id)
            }
        },
        [accesoConversaciones],
    )

    const cambiarEstado = (id, accion) => ejecutarAccion(`/conversaciones/${id}/estado`, { accion })
    const guardarNota = (id, nota) => ejecutarAccion(`/conversaciones/${id}/nota`, { nota })
    const enviarMensaje = (id, texto, solicitudId) =>
        ejecutarAccion(`/conversaciones/${id}/mensajes`, { texto, solicitudId }, 'post')

    const cargarAnteriores = async () => {
        if (!accesoConversaciones || !detalle?.hayAnteriores || operando.current) {
            return
        }
        operando.current = true
        setOcupado(true)
        try {
            const { data } = await clienteAxios.get(`/conversaciones/${detalle.id}`, {
                ...configAuth(),
                params: { antes: detalle.mensajes[0].id },
            })
            anterioresCargados.current = true
            setDetalle((actual) =>
                actual?.id === data.id
                    ? {
                          ...actual,
                          mensajes: [...data.mensajes, ...actual.mensajes],
                          hayAnteriores: data.hayAnteriores,
                      }
                    : actual,
            )
        } catch (error) {
            setErrorDetalle(mensajeError(error))
        } finally {
            operando.current = false
            setOcupado(false)
        }
    }

    const setPagina = (valor) => setPaginacion({ filtro, valor })

    const establecerBusqueda = (valor) => {
        setBusqueda(valor)
        setPagina(1)
    }

    return (
        <ConversacionesContext.Provider
            value={{
                conversaciones,
                seleccionada: detalle?.id === idSeleccionado ? detalle : null,
                conteos,
                busqueda,
                establecerBusqueda,
                filtro,
                pagina,
                setPagina,
                hayMas,
                cargando,
                error,
                errorDetalle,
                errorLectura,
                marcarLectura,
                ocupado,
                cambiarEstado,
                guardarNota,
                enviarMensaje,
                cargarAnteriores,
                actualizar: () => setActualizacion((valor) => valor + 1),
            }}
        >
            {children}
        </ConversacionesContext.Provider>
    )
}

export { ConversacionesProvider }
export default ConversacionesContext
