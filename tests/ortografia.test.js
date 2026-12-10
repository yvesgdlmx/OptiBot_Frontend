import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import nspell from 'nspell'
import { encontrarErrores, aplicarCorreccion } from '../src/helpers/ortografia.js'

const corrector = nspell(
    readFileSync(new URL('../public/diccionarios/es-mx/index.aff', import.meta.url), 'utf8'),
    readFileSync(new URL('../public/diccionarios/es-mx/index.dic', import.meta.url), 'utf8'),
)

test('detecta errores y propone correcciones reales en espanol de Mexico', () => {
    const texto = 'Hola, nesesito informacion de contratacion. Tengo disponivilidad.'
    assert.deepEqual(
        encontrarErrores(texto, corrector).map((error) => error.palabra),
        ['nesesito', 'informacion', 'contratacion', 'disponivilidad'],
    )
    for (const [palabra, correccion] of [
        ['nesesito', 'necesito'],
        ['contratacion', 'contratación'],
        ['disponivilidad', 'disponibilidad'],
    ]) {
        assert.ok(corrector.suggest(palabra).includes(correccion))
    }
})

test('respeta palabras correctas, acentos, marcas, siglas, enlaces y correos', () => {
    const texto =
        'Buenos días, me interesa la vacante de producción y limpieza en Optimex SA de CV. Envío mi disponibilidad por WhatsApp: contakto@optimex.test https://optimex.test/nesesito www.optimex.test/kontratar'
    assert.deepEqual(encontrarErrores(texto, corrector), [])
})

test('corrige solo la ocurrencia elegida y conserva emojis, saltos y puntuacion', () => {
    const texto = '👋 Hola, nesesito información.\nTambién nesesito trabajo.'
    const errores = encontrarErrores(texto, corrector)
    assert.equal(errores.length, 2)
    assert.equal(texto.slice(errores[1].inicio, errores[1].fin), 'nesesito')
    assert.equal(
        aplicarCorreccion(texto, errores[1], 'necesito'),
        '👋 Hola, nesesito información.\nTambién necesito trabajo.',
    )
})

test('no sustituye posiciones antiguas despues de editar el mensaje', () => {
    const error = encontrarErrores('nesesito trabajo', corrector)[0]
    assert.equal(aplicarCorreccion('Hola, nesesito trabajo', error, 'necesito'), null)
    assert.equal(aplicarCorreccion('nesesito trabajo', null, 'necesito'), null)
})

test('permite omitir un nombre sin ocultar otros errores y limita palabras desmesuradas', () => {
    assert.deepEqual(
        encontrarErrores('Zzxnombre nesesito', corrector, ['zzxnombre']).map(
            (error) => error.palabra,
        ),
        ['nesesito'],
    )
    assert.equal(encontrarErrores('z'.repeat(100), corrector).length, 1)
})
