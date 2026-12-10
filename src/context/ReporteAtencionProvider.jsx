import { createContext, useEffect, useRef, useState } from 'react'
import clienteAxios from '../config/clienteAxios.jsx'

const ReporteAtencionContext = createContext()
const configuracion = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
})

const ReporteAtencionProvider = ({ children }) => {
    const [filtros, setFiltros] = useState(() => ({
        mes: new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 7),
        usuarioId: '',
        vacanteId: '',
        pagina: 1,
    }))
    const [datos, setDatos] = useState(null)
    const [opciones, setOpciones] = useState({ usuarios: [], vacantes: [] })
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [exportando, setExportando] = useState(false)
    const [errorExportacion, setErrorExportacion] = useState('')
    const [revision, setRevision] = useState(0)
    const descarga = useRef(null)

    useEffect(() => {
        return () => {
            descarga.current?.abort()
        }
    }, [])

    useEffect(() => {
        const controlador = new AbortController()
        const consultar = async () => {
            setCargando(true)
            setError('')
            setErrorExportacion('')
            setDatos(null)
            try {
                const { data } = await clienteAxios.get('/indicadores/reporte-atencion', {
                    ...configuracion(),
                    params: filtros,
                    signal: controlador.signal,
                })
                if (!controlador.signal.aborted) {
                    setDatos(data)
                    setOpciones({ usuarios: data.usuarios, vacantes: data.vacantes })
                }
            } catch (error) {
                if (!controlador.signal.aborted) {
                    setError(error.response?.data?.msg || 'No se pudo cargar el reporte')
                }
            } finally {
                if (!controlador.signal.aborted) {
                    setCargando(false)
                }
            }
        }
        consultar()
        return () => {
            controlador.abort()
        }
    }, [filtros, revision])

    const exportar = async () => {
        if (descarga.current) {
            return
        }
        const controlador = new AbortController()
        descarga.current = controlador
        setExportando(true)
        setErrorExportacion('')
        try {
            const { data } = await clienteAxios.get('/indicadores/reporte-atencion', {
                ...configuracion(),
                params: { ...filtros, formato: 'xlsx' },
                responseType: 'blob',
                signal: controlador.signal,
            })
            if (!controlador.signal.aborted) {
                const url = URL.createObjectURL(data)
                const enlace = document.createElement('a')
                enlace.href = url
                enlace.download = `reporte-atencion-${filtros.mes}.xlsx`
                document.body.appendChild(enlace)
                enlace.click()
                enlace.remove()
                setTimeout(() => URL.revokeObjectURL(url), 1000)
            }
        } catch (error) {
            if (!controlador.signal.aborted) {
                let mensaje = 'No se pudo exportar el reporte'
                if (error.response?.data instanceof Blob) {
                    try {
                        mensaje = JSON.parse(await error.response.data.text()).msg || mensaje
                    } catch {
                        // Conservar el mensaje generico si no se recibio JSON.
                    }
                }
                setErrorExportacion(mensaje)
            }
        } finally {
            descarga.current = null
            if (!controlador.signal.aborted) {
                setExportando(false)
            }
        }
    }

    return (
        <ReporteAtencionContext.Provider
            value={{
                filtros,
                setFiltros,
                datos,
                opciones,
                cargando,
                error,
                exportando,
                errorExportacion,
                exportar,
                actualizar: () => setRevision((valor) => valor + 1),
            }}
        >
            {children}
        </ReporteAtencionContext.Provider>
    )
}

export { ReporteAtencionProvider }
export default ReporteAtencionContext
