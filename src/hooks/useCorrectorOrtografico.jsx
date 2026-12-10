import { useEffect, useRef, useState } from 'react'

const useCorrectorOrtografico = (texto) => {
    const trabajador = useRef(null)
    const revision = useRef(0)
    const [estado, setEstado] = useState('cargando')
    const [resultado, setResultado] = useState({ texto: '', errores: [] })
    const [sugerencias, setSugerencias] = useState(null)
    const [ignoradas, setIgnoradas] = useState([])
    const [intento, setIntento] = useState(0)

    useEffect(() => {
        const proceso = new Worker(new URL('../workers/corrector.js', import.meta.url), {
            type: 'module',
        })
        trabajador.current = proceso
        proceso.onmessage = ({ data }) => {
            if (data.tipo === 'listo') {
                setEstado('listo')
            } else if (data.tipo === 'error') {
                setEstado('error')
            } else if (data.tipo === 'revision' && data.id === revision.current) {
                setResultado(data)
            } else if (data.tipo === 'sugerencias') {
                setSugerencias(data)
            }
        }
        proceso.onerror = () => setEstado('error')
        return () => {
            proceso.terminate()
            trabajador.current = null
        }
    }, [intento])

    useEffect(() => {
        revision.current++
        const id = revision.current
        const espera = setTimeout(() => {
            trabajador.current?.postMessage({ tipo: 'revisar', id, texto, ignoradas })
        }, 350)
        return () => clearTimeout(espera)
    }, [texto, ignoradas, intento])

    const pedirSugerencias = (error) => {
        trabajador.current?.postMessage({
            tipo: 'sugerir',
            palabra: error.palabra,
            clave: `${error.inicio}:${error.palabra}`,
        })
    }
    const ignorar = (palabra) =>
        setIgnoradas((actuales) => [...actuales, palabra.toLocaleLowerCase('es-MX')])
    const reintentar = () => {
        setEstado('cargando')
        setIntento((valor) => valor + 1)
    }
    const errores =
        resultado.texto === texto && estado === 'listo'
            ? resultado.errores.filter(
                  (error) => !ignoradas.includes(error.palabra.toLocaleLowerCase('es-MX')),
              )
            : []

    return {
        estado,
        errores,
        sugerencias,
        pedirSugerencias,
        ignorar,
        reintentar,
        revisando: texto.trim().length > 0 && resultado.texto !== texto,
    }
}

export default useCorrectorOrtografico
