import { createContext, useEffect, useRef, useState } from 'react'
import clienteAxios from '../config/clienteAxios.jsx'

const UsuariosContext = createContext()
const configAuth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })

const UsuariosProvider = ({ children }) => {
    const [usuarios, setUsuarios] = useState([])
    const [resumen, setResumen] = useState({ total: 0, administradores: 0, reclutadores: 0 })
    const [busqueda, setBusqueda] = useState('')
    const [rol, setRol] = useState('todos')
    const [pagina, setPagina] = useState(1)
    const [total, setTotal] = useState(0)
    const [hayMas, setHayMas] = useState(false)
    const [cargando, setCargando] = useState(true)
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')
    const [errorFormulario, setErrorFormulario] = useState('')
    const [formularioActivo, setFormularioActivo] = useState(false)
    const [aviso, setAviso] = useState('')
    const [actualizacion, setActualizacion] = useState(0)
    const guardandoRef = useRef(false)

    useEffect(() => {
        const controlador = new AbortController()
        const obtenerUsuarios = async () => {
            setCargando(true)
            try {
                const { data } = await clienteAxios.get('/usuarios', {
                    ...configAuth(),
                    signal: controlador.signal,
                    params: { pagina, busqueda, rol },
                })
                if (!controlador.signal.aborted) {
                    setUsuarios(data.usuarios)
                    setResumen(data.resumen)
                    setTotal(data.total)
                    setHayMas(data.hayMas)
                    setError('')
                }
            } catch (error) {
                if (error.code !== 'ERR_CANCELED') {
                    setError(
                        error.response?.data?.msg ||
                            'No se pudieron cargar los usuarios. Comprueba tu conexión',
                    )
                }
            } finally {
                if (!controlador.signal.aborted) {
                    setCargando(false)
                }
            }
        }
        const espera = setTimeout(obtenerUsuarios, 250)
        return () => {
            clearTimeout(espera)
            controlador.abort()
        }
    }, [pagina, busqueda, rol, actualizacion])

    const crearUsuario = async (datosUsuario) => {
        if (guardandoRef.current) {
            return { success: false }
        }
        guardandoRef.current = true
        setGuardando(true)
        setErrorFormulario('')

        try {
            const { data } = await clienteAxios.post('/usuarios', datosUsuario, configAuth())
            setAviso(`Se creó el acceso de ${data.usuario.nombre}. Ya puede iniciar sesión.`)
            setFormularioActivo(false)
            setBusqueda('')
            setRol('todos')
            setPagina(1)
            setActualizacion((valor) => valor + 1)
            return { success: true }
        } catch (error) {
            setErrorFormulario(
                error.response?.data?.msg ||
                    'No se pudo confirmar la creación. Revisa la lista antes de intentarlo otra vez',
            )
            return { success: false }
        } finally {
            guardandoRef.current = false
            setGuardando(false)
        }
    }

    const abrirFormularioCrear = () => {
        setErrorFormulario('')
        setAviso('')
        setFormularioActivo(true)
    }
    const cerrarFormulario = () => {
        if (!guardandoRef.current) {
            setFormularioActivo(false)
            setErrorFormulario('')
        }
    }
    const establecerBusqueda = (valor) => {
        setBusqueda(valor)
        setPagina(1)
    }
    const establecerRol = (valor) => {
        setRol(valor)
        setPagina(1)
    }

    return (
        <UsuariosContext.Provider
            value={{
                usuarios,
                resumen,
                busqueda,
                establecerBusqueda,
                rol,
                establecerRol,
                pagina,
                setPagina,
                total,
                hayMas,
                cargando,
                guardando,
                error,
                errorFormulario,
                setErrorFormulario,
                formularioActivo,
                abrirFormularioCrear,
                cerrarFormulario,
                crearUsuario,
                aviso,
                actualizar: () => setActualizacion((valor) => valor + 1),
            }}
        >
            {children}
        </UsuariosContext.Provider>
    )
}

export { UsuariosProvider }
export default UsuariosContext
