import nspell from 'nspell'
import { encontrarErrores } from '../helpers/ortografia.js'

const base = `${import.meta.env.BASE_URL}diccionarios/es-mx/`
const cargarArchivo = async (nombre) => {
    const respuesta = await fetch(`${base}${nombre}`)
    if (!respuesta.ok) {
        throw new Error('Diccionario no disponible')
    }
    return respuesta.text()
}

const diccionario = Promise.all([cargarArchivo('index.aff'), cargarArchivo('index.dic')]).then(
    ([afijos, palabras]) => {
        const corrector = nspell(afijos, palabras)
        self.postMessage({ tipo: 'listo' })
        return corrector
    },
)

// Comunicar el fallo sin dejar una promesa rechazada sin manejar.
diccionario.catch(() => self.postMessage({ tipo: 'error' }))

const cache = new Map()
self.onmessage = async ({ data }) => {
    try {
        const corrector = await diccionario
        if (data.tipo === 'revisar') {
            self.postMessage({
                tipo: 'revision',
                id: data.id,
                texto: data.texto,
                errores: encontrarErrores(data.texto, corrector, data.ignoradas),
            })
        } else if (data.tipo === 'sugerir') {
            if (!cache.has(data.palabra)) {
                const opciones =
                    data.palabra.length <= 32
                        ? corrector.suggest(data.palabra.normalize('NFC')).slice(0, 5)
                        : []
                if (cache.size > 100) {
                    cache.clear()
                }
                cache.set(data.palabra, opciones)
            }
            self.postMessage({
                tipo: 'sugerencias',
                clave: data.clave,
                opciones: cache.get(data.palabra),
            })
        }
    } catch {
        self.postMessage({ tipo: 'error' })
    }
}
