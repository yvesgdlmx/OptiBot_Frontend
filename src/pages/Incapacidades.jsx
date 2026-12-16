import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import BandejaIncapacidades from '../components/BandejaIncapacidades.jsx'
import ModalIncapacidad from '../components/ModalIncapacidad.jsx'
import useAuth from '../hooks/useAuth.jsx'
import useIncapacidades from '../hooks/useIncapacidades.jsx'

const mensajeError = (error) =>
    error.response?.data?.msg || 'No se pudo completar la operación. Intenta nuevamente.'

function Incapacidades() {
    const { auth } = useAuth()
    const { acceso, actualizarAcceso, listar, detalle, fotografia, configurar, guardar } =
        useIncapacidades()
    const [pagina, establecerPagina] = useState(1)
    const [lista, establecerLista] = useState(null)
    const [seleccion, establecerSeleccion] = useState(null)
    const [solicitud, establecerSolicitud] = useState(null)
    const [imagen, establecerImagen] = useState('')
    const [errorFoto, establecerErrorFoto] = useState('')
    const [configuracion, establecerConfiguracion] = useState(null)
    const [error, establecerError] = useState('')
    const [aviso, establecerAviso] = useState('')
    const [revision, establecerRevision] = useState(0)
    const [ocupado, establecerOcupado] = useState(false)
    const [verConfiguracion, establecerVerConfiguracion] = useState(false)
    const esAdmin = auth.rol === 'admin'
    const operacion = useRef(false)
    const [revisionFoto, establecerRevisionFoto] = useState(0)
    const [revisionDetalle, establecerRevisionDetalle] = useState(0)

    useEffect(() => {
        if (!acceso.permitido) {
            return
        }
        const controlador = new AbortController()
        listar(pagina, controlador.signal)
            .then((datos) => {
                if (!controlador.signal.aborted) {
                    establecerLista(datos)
                }
            })
            .catch((fallo) => {
                if (!controlador.signal.aborted) {
                    establecerError(mensajeError(fallo))
                }
            })
        return () => controlador.abort()
    }, [listar, pagina, revision, acceso.permitido])

    useEffect(() => {
        if (!esAdmin) {
            return
        }
        let vigente = true
        configurar()
            .then((datos) => {
                if (vigente) {
                    establecerConfiguracion(datos)
                }
            })
            .catch((fallo) => {
                if (vigente) {
                    establecerError(mensajeError(fallo))
                }
            })
        return () => {
            vigente = false
        }
    }, [configurar, esAdmin])

    useEffect(() => {
        if (!seleccion || !acceso.permitido) {
            return
        }
        const controlador = new AbortController()
        detalle(seleccion, controlador.signal)
            .then((datos) => {
                if (!controlador.signal.aborted) {
                    establecerSolicitud(datos)
                }
            })
            .catch((fallo) => {
                if (!controlador.signal.aborted) {
                    establecerError(mensajeError(fallo))
                }
            })
        return () => controlador.abort()
    }, [seleccion, detalle, acceso.permitido, revisionDetalle])

    useEffect(() => {
        if (!seleccion || !acceso.permitido) {
            return
        }
        const controlador = new AbortController()
        let url = ''
        fotografia(seleccion, controlador.signal)
            .then((archivo) => {
                if (!controlador.signal.aborted) {
                    url = URL.createObjectURL(archivo)
                    establecerImagen(url)
                }
            })
            .catch(() => {
                if (!controlador.signal.aborted) {
                    establecerErrorFoto(
                        'No se pudo cargar la fotografía. Puedes volver a intentarlo.',
                    )
                }
            })
        return () => {
            controlador.abort()
            if (url) {
                URL.revokeObjectURL(url)
            }
        }
    }, [seleccion, fotografia, acceso.permitido, revisionFoto])

    const ejecutar = async (tarea) => {
        if (operacion.current) {
            return
        }
        operacion.current = true
        establecerOcupado(true)
        establecerError('')
        establecerAviso('')
        try {
            const resultado = await tarea()
            establecerAviso(resultado.msg)
            establecerRevision((valor) => valor + 1)
            await actualizarAcceso()
        } catch (fallo) {
            establecerError(mensajeError(fallo))
        } finally {
            operacion.current = false
            establecerOcupado(false)
        }
    }

    const abrirNotificacion = (id) => {
        establecerSolicitud(null)
        establecerImagen('')
        establecerErrorFoto('')
        establecerError('')
        establecerAviso('')
        establecerSeleccion(id)
    }

    const cerrarNotificacion = () => {
        if (operacion.current) {
            return
        }
        establecerSeleccion(null)
        establecerError('')
        establecerAviso('')
    }

    const guardarDetalle = () =>
        ejecutar(async () => {
            const resultado = await guardar(solicitud.id, {
                notas: solicitud.notas,
                ...(esAdmin ? { responsableId: solicitud.responsableId } : {}),
            })
            establecerSolicitud(await detalle(solicitud.id))
            return resultado
        })

    if (acceso.cargando) {
        return (
            <p role="status" className="p-8">
                Comprobando acceso a incapacidades…
            </p>
        )
    }
    if (!acceso.permitido) {
        return (
            <div className="p-8">
                <h1 className="text-xl font-semibold">Incapacidades</h1>
                <p className="my-4">Esta sección requiere autorización del administrador.</p>
                <Link to="/panel">Volver al inicio</Link>
            </div>
        )
    }
    return (
        <>
            <BandejaIncapacidades
                esAdmin={esAdmin}
                acceso={acceso}
                lista={lista}
                pagina={pagina}
                error={seleccion ? '' : error}
                aviso={seleccion ? '' : aviso}
                configuracion={configuracion}
                ocupado={ocupado}
                verConfiguracion={verConfiguracion}
                cambiarConfiguracion={establecerConfiguracion}
                alternarConfiguracion={() => establecerVerConfiguracion(!verConfiguracion)}
                guardarConfiguracion={() =>
                    ejecutar(() =>
                        configurar({
                            habilitado: configuracion.habilitado,
                            responsableId: configuracion.responsableId,
                        }),
                    )
                }
                actualizar={() => {
                    establecerError('')
                    establecerLista(null)
                    establecerRevision((valor) => valor + 1)
                    actualizarAcceso()
                }}
                cambiarPagina={(valor) => {
                    establecerLista(null)
                    establecerError('')
                    establecerPagina(valor)
                }}
                abrir={abrirNotificacion}
            />
            {seleccion && (
                <ModalIncapacidad
                    key={seleccion}
                    folio={seleccion}
                    solicitud={solicitud}
                    imagen={imagen}
                    errorFoto={errorFoto}
                    error={error}
                    aviso={aviso}
                    configuracion={configuracion}
                    esAdmin={esAdmin}
                    ocupado={ocupado}
                    cambiarSolicitud={establecerSolicitud}
                    guardar={guardarDetalle}
                    cerrar={cerrarNotificacion}
                    reintentarFoto={() => {
                        establecerErrorFoto('')
                        establecerImagen('')
                        establecerRevisionFoto((valor) => valor + 1)
                    }}
                    reintentarDetalle={() => {
                        establecerError('')
                        establecerRevisionDetalle((valor) => valor + 1)
                    }}
                />
            )}
        </>
    )
}

export default Incapacidades
