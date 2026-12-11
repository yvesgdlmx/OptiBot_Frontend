import test from 'node:test'
import assert from 'node:assert/strict'
import {
    obtenerCodigosVisibles,
    presentarCodigos,
    obtenerPosicionesFlujo,
    moverPasoFlujo,
    prepararNuevoPaso,
    obtenerGruposFlujo,
    crearGrupoFlujo,
    renombrarGrupoFlujo,
    asignarGrupoFlujo,
    estaPasoHabilitado,
} from '../src/helpers/mapaFlujo.js'

const nodos = [
    { codigo: 'M00', grupo: 'Inicio', opciones: [{ destino: 'P00' }] },
    { codigo: 'P00', grupo: 'Producción', opciones: [{ destino: 'P10' }] },
    { codigo: 'P01', grupo: 'Producción', opciones: [{ destino: 'P20' }] },
    { codigo: 'P04', grupo: 'Producción', opciones: [] },
    { codigo: 'P10', grupo: 'Producción', opciones: [] },
    { codigo: 'P20', grupo: 'Producción', opciones: [] },
]

test('el interruptor distingue pasos desactivados, controles antiguos y tramites pendientes', () => {
    assert.equal(
        estaPasoHabilitado({ estado: 'activo', habilitado: true }, { activo: false }),
        true,
    )
    assert.equal(
        estaPasoHabilitado({ estado: 'activo', habilitado: false }, { activo: true }),
        false,
    )
    assert.equal(estaPasoHabilitado({ estado: 'activo' }, { activo: false }), false)
    assert.equal(estaPasoHabilitado({ estado: 'pendiente', habilitado: true }), false)
    assert.equal(estaPasoHabilitado({ estado: 'retirado', habilitado: true }), false)
})

test('restaura encabezados antiguos y guarda grupos vacios sin mover pasos ni sus conexiones', () => {
    const flujo = { nodos: structuredClone(nodos) }
    const posiciones = obtenerPosicionesFlujo(flujo.nodos)
    const conGrupo = crearGrupoFlujo(flujo, 'Seguimiento')
    assert.deepEqual(conGrupo.grupos, [
        { nombre: 'Inicio', columna: 0 },
        { nombre: 'Producción', columna: 1 },
        { nombre: 'Seguimiento', columna: 2 },
    ])
    assert.deepEqual(obtenerPosicionesFlujo(conGrupo.nodos, conGrupo.grupos), posiciones)
    assert.deepEqual(obtenerGruposFlujo(JSON.parse(JSON.stringify(conGrupo))), conGrupo.grupos)
    const renombrado = renombrarGrupoFlujo(conGrupo, 'Producción', 'Vacantes de producción')
    assert.equal(renombrado.grupos[1].columna, 1)
    assert.equal(renombrado.grupos[1].nombre, 'Vacantes de producción')
    assert.ok(renombrado.nodos.slice(1).every((nodo) => nodo.grupo === 'Vacantes de producción'))
    assert.deepEqual(
        renombrado.nodos.map((nodo) => nodo.opciones),
        flujo.nodos.map((nodo) => nodo.opciones),
    )
    assert.deepEqual(obtenerCodigosVisibles(renombrado.nodos), obtenerCodigosVisibles(nodos))
    assert.throws(() => crearGrupoFlujo(conGrupo, ' seguimiento '), /Ya existe/)
    assert.throws(() => renombrarGrupoFlujo(conGrupo, 'Inicio', 'Seguimiento'), /Ya existe/)
    assert.throws(() => crearGrupoFlujo(conGrupo, ' '), /nombre/)
})

test('asigna un paso a una columna libre del grupo y conserva las posiciones de los otros', () => {
    const flujo = crearGrupoFlujo({ nodos }, 'Seguimiento')
    const asignado = asignarGrupoFlujo(flujo, 'P10', 'Seguimiento')
    const paso = asignado.nodos.find((nodo) => nodo.codigo === 'P10')
    assert.deepEqual(paso.posicion, { columna: 2, fila: 0 })
    assert.equal(paso.grupo, 'Seguimiento')
    for (const nodo of flujo.nodos.filter((nodo) => nodo.codigo !== 'P10')) {
        assert.deepEqual(
            asignado.nodos.find((paso) => paso.codigo === nodo.codigo),
            nodo,
        )
    }
    const movidos = moverPasoFlujo(asignado.nodos, 'P20', { columna: 2, fila: 0 }, asignado.grupos)
    assert.equal(movidos.find((nodo) => nodo.codigo === 'P20').grupo, 'Seguimiento')
    assert.equal(movidos.find((nodo) => nodo.codigo === 'P10').grupo, 'Producción')
    assert.deepEqual(
        movidos.map((nodo) => nodo.opciones),
        nodos.map((nodo) => nodo.opciones),
    )
})

test('numera consecutivamente sin cambiar identidades, conexiones ni orden al mover pasos', () => {
    const copia = structuredClone(nodos)
    const codigos = obtenerCodigosVisibles(copia)
    assert.deepEqual(Object.values(codigos), ['M01', 'P01', 'P02', 'P03', 'P04', 'P05'])
    assert.equal(presentarCodigos('P00 → P10 y P20', codigos), 'P01 → P04 y P05')
    const movidos = moverPasoFlujo(copia, 'P20', { columna: 3, fila: 2 })
    assert.deepEqual(obtenerCodigosVisibles(movidos), codigos)
    assert.deepEqual(
        movidos.map((nodo) => nodo.opciones),
        nodos.map((nodo) => nodo.opciones),
    )
    assert.deepEqual(copia, nodos)
})

test('completa mapas antiguos, mueve en ambas direcciones e intercambia posiciones ocupadas', () => {
    const posiciones = obtenerPosicionesFlujo(nodos)
    const origen = posiciones.get('P20')
    const destino = posiciones.get('P00')
    const movidos = moverPasoFlujo(nodos, 'P20', destino)
    assert.deepEqual(movidos.find((nodo) => nodo.codigo === 'P20').posicion, destino)
    assert.deepEqual(movidos.find((nodo) => nodo.codigo === 'P00').posicion, origen)
    assert.equal(new Set(movidos.map((nodo) => JSON.stringify(nodo.posicion))).size, nodos.length)
    assert.deepEqual(
        obtenerPosicionesFlujo(JSON.parse(JSON.stringify(movidos))),
        new Map(movidos.map((nodo) => [nodo.codigo, nodo.posicion])),
    )
    for (const posicion of [
        { columna: -1, fila: 0 },
        { columna: 0, fila: 100 },
        { columna: 1.5, fila: 0 },
    ]) {
        assert.equal(moverPasoFlujo(nodos, 'P00', posicion), nodos)
    }
})

test('agrega al grupo seleccionado debajo o a la derecha sin pisar pasos ni reutilizar retirados', () => {
    const abajo = prepararNuevoPaso(nodos, 'P00', 'abajo')
    const derecha = prepararNuevoPaso(nodos, 'P00', 'derecha')
    assert.equal(abajo.codigo, 'P02')
    assert.deepEqual(abajo.posicion, { columna: 1, fila: 5 })
    assert.deepEqual(derecha.posicion, { columna: 2, fila: 0 })
    const siguiente = prepararNuevoPaso(
        [...nodos, { codigo: 'P02', grupo: 'Producción', posicion: abajo.posicion }],
        'P02',
    )
    assert.equal(siguiente.codigo, 'P05')
    assert.equal(obtenerCodigosVisibles([...nodos, { codigo: 'P02' }]).P02, 'P06')
    const limite = nodos.map((nodo, indice) => ({
        ...nodo,
        posicion: { columna: 99, fila: indice === 0 ? 99 : indice },
    }))
    assert.equal(prepararNuevoPaso(limite, 'M00', 'abajo'), null)
})
