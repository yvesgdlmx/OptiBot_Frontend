const palabrasEmpresa = new Set(['optimex', 'whatsapp'])

export function encontrarErrores(texto, corrector, ignoradas = []) {
    const omitir = new Set([
        ...palabrasEmpresa,
        ...ignoradas.map((palabra) => palabra.toLocaleLowerCase('es-MX')),
    ])
    const protegidos = [
        ...texto.matchAll(
            /(?:https?:\/\/|www\.)\S+|[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu,
        ),
    ]
    const errores = []
    for (const coincidencia of texto.matchAll(/[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu)) {
        const palabra = coincidencia[0]
        const inicio = coincidencia.index
        const fin = inicio + palabra.length
        if (
            protegidos.some(
                (fragmento) =>
                    inicio >= fragmento.index && inicio < fragmento.index + fragmento[0].length,
            )
        ) {
            continue
        }
        if (
            omitir.has(palabra.toLocaleLowerCase('es-MX')) ||
            (palabra.length <= 5 && palabra === palabra.toLocaleUpperCase('es-MX'))
        ) {
            continue
        }
        if (palabra.length > 64 || !corrector.correct(palabra.normalize('NFC'))) {
            errores.push({ palabra, inicio, fin })
        }
    }
    return errores
}

export function aplicarCorreccion(texto, error, sugerencia) {
    if (!error || texto.slice(error.inicio, error.fin) !== error.palabra) {
        return null
    }
    return texto.slice(0, error.inicio) + sugerencia + texto.slice(error.fin)
}
