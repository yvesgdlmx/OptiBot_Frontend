const ordenGrupos = [
    'Inicio',
    'Vacantes',
    'Producción',
    'Mantenimiento',
    'Intendencia',
    'Incapacidades',
    'Constancias',
    'Recursos Humanos',
    'Inasistencias',
    'Otros',
]

export function estaPasoHabilitado(nodo, control) {
    return (
        nodo.estado === 'activo' &&
        (nodo.habilitado === undefined ? control?.activo !== false : nodo.habilitado !== false)
    )
}

export function obtenerCodigosVisibles(nodos) {
    const contadores = new Map()
    return Object.fromEntries(
        nodos.map((nodo) => {
            const prefijo = nodo.codigo[0]
            const numero = (contadores.get(prefijo) || 0) + 1
            contadores.set(prefijo, numero)
            return [nodo.codigo, `${prefijo}${String(numero).padStart(2, '0')}`]
        }),
    )
}

export function presentarCodigos(texto, codigos) {
    return (texto || '').replace(/\b[A-Z]\d{2}\b/g, (codigo) => {
        return codigos[codigo] || codigo
    })
}

export function obtenerGruposFlujo(configuracion) {
    const guardados = configuracion.grupos || []
    const nombres = [...new Set(configuracion.nodos.map((nodo) => nodo.grupo))].sort((a, b) => {
        return (
            (ordenGrupos.includes(a) ? ordenGrupos.indexOf(a) : 20) -
            (ordenGrupos.includes(b) ? ordenGrupos.indexOf(b) : 20)
        )
    })
    const grupos = guardados.map((grupo) => ({ ...grupo }))
    for (const nombre of nombres) {
        if (!grupos.some((grupo) => grupo.nombre === nombre)) {
            let columna = 0
            while (grupos.some((grupo) => grupo.columna === columna)) {
                columna++
            }
            grupos.push({ nombre, columna })
        }
    }
    return grupos.sort((a, b) => a.columna - b.columna)
}

export function obtenerPosicionesFlujo(nodos, gruposConfigurados = []) {
    const grupos = [...new Set(nodos.map((nodo) => nodo.grupo))].sort((a, b) => {
        return (
            (ordenGrupos.includes(a) ? ordenGrupos.indexOf(a) : 20) -
            (ordenGrupos.includes(b) ? ordenGrupos.indexOf(b) : 20)
        )
    })
    const posiciones = new Map()
    // Reservar primero las posiciones guardadas; completar flujos antiguos sin moverlas.
    for (const nodo of nodos) {
        if (nodo.posicion) {
            posiciones.set(nodo.codigo, { ...nodo.posicion })
        }
    }
    for (const grupo of grupos) {
        let fila = 0
        const columna =
            gruposConfigurados.find((fila) => fila.nombre === grupo)?.columna ??
            grupos.indexOf(grupo)
        for (const nodo of nodos.filter((paso) => paso.grupo === grupo)) {
            if (!posiciones.has(nodo.codigo)) {
                while (
                    [...posiciones.values()].some((posicion) => {
                        return posicion.columna === columna && posicion.fila === fila
                    })
                ) {
                    fila++
                }
                posiciones.set(nodo.codigo, { columna, fila })
            }
            fila++
        }
    }
    return posiciones
}

export function moverPasoFlujo(nodos, codigo, destino, grupos = []) {
    if (
        !Number.isInteger(destino.columna) ||
        !Number.isInteger(destino.fila) ||
        destino.columna < 0 ||
        destino.fila < 0 ||
        destino.columna > 99 ||
        destino.fila > 99
    ) {
        return nodos
    }
    const posiciones = obtenerPosicionesFlujo(nodos, grupos)
    const origen = posiciones.get(codigo)
    if (!origen) {
        return nodos
    }
    const ocupado = nodos.find((nodo) => {
        const posicion = posiciones.get(nodo.codigo)
        return (
            nodo.codigo !== codigo &&
            posicion.columna === destino.columna &&
            posicion.fila === destino.fila
        )
    })
    return nodos.map((nodo) => {
        const posicion =
            nodo.codigo === codigo
                ? { ...destino }
                : nodo.codigo === ocupado?.codigo
                  ? { ...origen }
                  : posiciones.get(nodo.codigo)
        const cambia = nodo.codigo === codigo || nodo.codigo === ocupado?.codigo
        return {
            ...nodo,
            grupo: cambia
                ? grupos.find((grupo) => grupo.columna === posicion.columna)?.nombre || nodo.grupo
                : nodo.grupo,
            posicion,
        }
    })
}

export function prepararNuevoPaso(nodos, seleccionado, direccion = 'abajo', grupos = []) {
    const posiciones = obtenerPosicionesFlujo(nodos, grupos)
    const origen = posiciones.get(seleccionado) || { columna: 0, fila: 0 }
    const posicion = { ...origen }
    const eje = direccion === 'derecha' ? 'columna' : 'fila'
    do {
        posicion[eje]++
    } while (
        [...posiciones.values()].some((ocupada) => {
            return ocupada.columna === posicion.columna && ocupada.fila === posicion.fila
        })
    )
    if (posicion[eje] > 99 || nodos.length >= 100) {
        return null
    }
    const prefijo = seleccionado?.[0] || 'X'
    const codigo = Array.from({ length: 100 }, (_, numero) => {
        return `${prefijo}${String(numero).padStart(2, '0')}`
    }).find((candidato) => {
        return (
            !['P03', 'L03'].includes(candidato) && !nodos.some((nodo) => nodo.codigo === candidato)
        )
    })
    return codigo ? { codigo, posicion, posiciones } : null
}

function fijarDistribucion(configuracion) {
    const grupos = obtenerGruposFlujo(configuracion)
    const posiciones = obtenerPosicionesFlujo(configuracion.nodos, grupos)
    return {
        ...configuracion,
        grupos,
        nodos: configuracion.nodos.map((nodo) => ({
            ...nodo,
            posicion: posiciones.get(nodo.codigo),
        })),
    }
}

export function crearGrupoFlujo(configuracion, entrada) {
    const nombre = entrada.trim()
    const flujo = fijarDistribucion(configuracion)
    if (!nombre || nombre.length > 50) {
        throw new Error('Escribe un nombre de grupo de entre 1 y 50 caracteres')
    }
    if (
        flujo.grupos.some(
            (grupo) =>
                grupo.nombre.toLocaleLowerCase('es-MX') === nombre.toLocaleLowerCase('es-MX'),
        )
    ) {
        throw new Error('Ya existe un grupo con ese nombre')
    }
    let columna = 0
    while (
        flujo.grupos.some((grupo) => grupo.columna === columna) ||
        flujo.nodos.some((nodo) => nodo.posicion.columna === columna)
    ) {
        columna++
    }
    if (columna > 99) {
        throw new Error('El mapa admite hasta 100 columnas')
    }
    return { ...flujo, grupos: [...flujo.grupos, { nombre, columna }] }
}

export function renombrarGrupoFlujo(configuracion, anterior, entrada) {
    const nombre = entrada.trim()
    const flujo = fijarDistribucion(configuracion)
    if (!nombre || nombre.length > 50) {
        throw new Error('Escribe un nombre de grupo de entre 1 y 50 caracteres')
    }
    if (
        flujo.grupos.some(
            (grupo) =>
                grupo.nombre !== anterior &&
                grupo.nombre.toLocaleLowerCase('es-MX') === nombre.toLocaleLowerCase('es-MX'),
        )
    ) {
        throw new Error('Ya existe un grupo con ese nombre')
    }
    return {
        ...flujo,
        grupos: flujo.grupos.map((grupo) =>
            grupo.nombre === anterior ? { ...grupo, nombre } : grupo,
        ),
        nodos: flujo.nodos.map((nodo) =>
            nodo.grupo === anterior ? { ...nodo, grupo: nombre } : nodo,
        ),
    }
}

export function asignarGrupoFlujo(configuracion, codigo, nombre) {
    const flujo = fijarDistribucion(configuracion)
    const grupo = flujo.grupos.find((fila) => fila.nombre === nombre)
    const nodo = flujo.nodos.find((fila) => fila.codigo === codigo)
    if (!grupo || !nodo || nodo.grupo === nombre) {
        return configuracion
    }
    let fila = 0
    while (
        flujo.nodos.some(
            (paso) =>
                paso.codigo !== codigo &&
                paso.posicion.columna === grupo.columna &&
                paso.posicion.fila === fila,
        )
    ) {
        fila++
    }
    if (fila > 99) {
        throw new Error('La columna de ese grupo está llena')
    }
    return {
        ...flujo,
        nodos: flujo.nodos.map((paso) =>
            paso.codigo === codigo
                ? { ...paso, grupo: nombre, posicion: { columna: grupo.columna, fila } }
                : paso,
        ),
    }
}
