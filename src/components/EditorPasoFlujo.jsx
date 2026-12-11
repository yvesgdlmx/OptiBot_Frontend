import { useState } from 'react'
import { Plus, Trash2, RotateCcw, Send, Play, LockKeyhole, X } from 'lucide-react'
import { presentarCodigos, estaPasoHabilitado } from '../helpers/mapaFlujo.js'

const pendientes = ['I00', 'I01', 'I02', 'C00', 'C01', 'C02']
const convertirFecha = (valor) =>
    valor ? new Date(new Date(valor).getTime() - 6 * 3600000).toISOString().slice(0, 16) : ''
const convertirUtc = (valor) => (valor ? new Date(`${valor}:00-06:00`).toISOString() : null)

function EditorPasoFlujo({
    nodo,
    nodos,
    codigos,
    grupos,
    abrirGrupos,
    cambiar,
    referencia,
    base,
    control,
    cambiarControl,
    eliminar,
    restaurar,
    probar,
    simulacion,
    probando,
    ocupado,
    cerrar,
}) {
    const [pestana, setPestana] = useState('mensaje')
    const [mensajePrueba, setMensajePrueba] = useState('')
    const habilitado = estaPasoHabilitado(nodo, control)
    const claseCampo =
        'w-full rounded-lg border border-borde bg-white px-3 py-2.5 text-sm outline-none focus:border-primario focus:ring-2 focus:ring-blue-50 disabled:bg-slate-50'
    const cambiarOpcion = (indice, cambios) =>
        cambiar({
            opciones: nodo.opciones.map((opcion, posicion) =>
                posicion === indice ? { ...opcion, ...cambios } : opcion,
            ),
        })
    const nuevoNumero = () => {
        for (let numero = 1; numero < 100; numero++) {
            if (!nodo.opciones.some((opcion) => opcion.numero === String(numero))) {
                return String(numero)
            }
        }
        return '99'
    }
    const mensaje = [
        nodo.texto,
        ...nodo.opciones
            .filter((opcion) => {
                const destino = nodos.find((paso) => paso.codigo === opcion.destino)
                return (
                    destino &&
                    (estaPasoHabilitado(destino) || ['I00', 'C00'].includes(destino.codigo))
                )
            })
            .map((opcion) => `${opcion.numero}. ${opcion.etiqueta}`),
        nodo.pie,
    ]
        .filter(Boolean)
        .join('\n')

    return (
        <aside
            aria-label="Editor del paso"
            className="flex h-full min-h-0 flex-col overflow-hidden border-l border-borde bg-white"
        >
            <div className="shrink-0 border-b border-borde px-5 pt-4">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-[12px] font-semibold tracking-wider text-primario">
                            PASO {codigos[nodo.codigo]}
                        </p>
                        <h2 className="mt-1 text-base font-semibold">Editar contenido</h2>
                    </div>
                    <span
                        className={`rounded-full px-2.5 py-1 text-[12px] ${nodo.estado === 'pendiente' ? 'bg-amber-50 text-amber-700' : !habilitado ? 'bg-slate-100 text-secundario' : 'bg-blue-50 text-primario'}`}
                    >
                        {nodo.estado === 'pendiente'
                            ? 'Pendiente'
                            : !habilitado
                              ? 'Desactivado'
                              : 'Activo'}
                    </span>
                    <button
                        type="button"
                        onClick={cerrar}
                        aria-label="Cerrar editor del paso"
                        className="rounded-lg p-1.5 text-secundario hover:bg-suave"
                    >
                        <X size={16} />
                    </button>
                </div>
                <div className="mt-4 flex gap-5" role="tablist" aria-label="Contenido del paso">
                    {[
                        ['mensaje', 'Mensaje'],
                        ['opciones', 'Conexiones'],
                        ['referencia', 'Documento'],
                        ['prueba', 'Probar'],
                    ].map(([valor, nombre]) => (
                        <button
                            key={valor}
                            type="button"
                            role="tab"
                            aria-selected={pestana === valor}
                            onClick={() => setPestana(valor)}
                            className={`border-b-2 pb-3 text-[13px] font-medium ${pestana === valor ? 'border-primario text-primario' : 'border-transparent text-secundario hover:text-tinta'}`}
                        >
                            {nombre}
                        </button>
                    ))}
                </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">
                {pestana === 'mensaje' && (
                    <fieldset disabled={ocupado} className="space-y-5">
                        <label className="block text-[13px] font-medium">
                            Nombre del paso
                            <input
                                aria-label="Nombre del paso"
                                value={nodo.titulo}
                                onChange={(evento) => cambiar({ titulo: evento.target.value })}
                                maxLength={120}
                                className={`${claseCampo} mt-2`}
                            />
                        </label>
                        <div>
                            <label className="text-[13px] font-medium">
                                Grupo
                                <select
                                    aria-label="Grupo del paso"
                                    value={nodo.grupo}
                                    onChange={(evento) => cambiar({ grupo: evento.target.value })}
                                    className={`${claseCampo} mt-2`}
                                >
                                    {grupos.map((grupo) => (
                                        <option key={grupo}>{grupo}</option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={abrirGrupos}
                                    className="mt-2 text-[12px] font-medium text-primario"
                                >
                                    Crear o renombrar grupos
                                </button>
                            </label>
                        </div>
                        {!pendientes.includes(nodo.codigo) && (
                            <div className="rounded-xl border border-borde p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-[13px] font-medium">Paso habilitado</span>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-label="Paso habilitado"
                                        aria-checked={habilitado}
                                        disabled={['M00', 'V00', 'H00'].includes(nodo.codigo)}
                                        onClick={() =>
                                            cambiar({
                                                habilitado: !habilitado,
                                                ...(nodo.estado === 'retirado'
                                                    ? { estado: 'activo' }
                                                    : {}),
                                            })
                                        }
                                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-40 ${habilitado ? 'bg-primario' : 'bg-slate-300'}`}
                                    >
                                        <span
                                            className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform ${habilitado ? 'left-0.5 translate-x-5' : 'left-0.5'}`}
                                        />
                                    </button>
                                </div>
                                <p className="mt-2 text-[12px] leading-5 text-secundario">
                                    {['M00', 'V00', 'H00'].includes(nodo.codigo)
                                        ? 'Este paso está protegido para conservar el menú y el acceso a Recursos Humanos.'
                                        : habilitado
                                          ? 'Disponible para el recorrido del bot. Guarda y publica para aplicar los cambios.'
                                          : 'Se ocultarán las opciones que llevan aquí. Se conservan su contenido y conexiones para reactivarlo.'}
                                </p>
                            </div>
                        )}
                        {pendientes.includes(nodo.codigo) && (
                            <p className="flex gap-2 rounded-xl bg-amber-50 p-3 text-[13px] leading-5 text-amber-800">
                                <LockKeyhole size={17} className="mt-0.5 shrink-0" />
                                Puedes revisar y editar este paso. La recepción de documentos y los
                                acuses siguen bloqueados hasta implementar los controles pendientes.
                            </p>
                        )}
                        <label className="block text-[13px] font-medium">
                            Mensaje para WhatsApp
                            <textarea
                                aria-label="Mensaje para WhatsApp"
                                value={nodo.texto}
                                onChange={(evento) => cambiar({ texto: evento.target.value })}
                                maxLength={4096}
                                rows={8}
                                className={`${claseCampo} mt-2 resize-y leading-6`}
                            />
                            <span className="mt-1 block text-right text-[12px] font-normal text-secundario">
                                {mensaje.length.toLocaleString('es-MX')} / 4,096 caracteres con
                                opciones
                            </span>
                        </label>
                        {['I00', 'C00'].includes(nodo.codigo) && (
                            <label className="block text-[13px] font-medium">
                                Aviso mientras no esté disponible
                                <textarea
                                    value={nodo.avisoNoDisponible}
                                    onChange={(evento) =>
                                        cambiar({ avisoNoDisponible: evento.target.value })
                                    }
                                    maxLength={1000}
                                    rows={3}
                                    className={`${claseCampo} mt-2 leading-6`}
                                />
                            </label>
                        )}
                        {nodo.codigo === 'M00' && (
                            <label className="block text-[13px] font-medium">
                                Instrucción final
                                <input
                                    value={nodo.pie}
                                    onChange={(evento) => cambiar({ pie: evento.target.value })}
                                    maxLength={300}
                                    className={`${claseCampo} mt-2`}
                                />
                            </label>
                        )}
                        {control && (
                            <div className="space-y-3 rounded-xl border border-borde p-4">
                                <p className="text-[12px] text-secundario">
                                    Vigencia en horario de Guadalajara
                                </p>
                                <label className="block text-[13px]">
                                    Inicio
                                    <input
                                        type="datetime-local"
                                        value={convertirFecha(control.vigenteDesde)}
                                        onChange={(evento) =>
                                            cambiarControl({
                                                ...control,
                                                vigenteDesde: convertirUtc(evento.target.value),
                                            })
                                        }
                                        className={`${claseCampo} mt-1`}
                                    />
                                </label>
                                <label className="block text-[13px]">
                                    Fin
                                    <input
                                        type="datetime-local"
                                        value={convertirFecha(control.vigenteHasta)}
                                        onChange={(evento) =>
                                            cambiarControl({
                                                ...control,
                                                vigenteHasta: convertirUtc(evento.target.value),
                                            })
                                        }
                                        className={`${claseCampo} mt-1`}
                                    />
                                </label>
                            </div>
                        )}
                        <div>
                            <p className="mb-3 text-[12px] font-semibold tracking-wider text-secundario uppercase">
                                Vista previa del mensaje
                            </p>
                            <div className="rounded-2xl bg-[#edf4f1] p-4">
                                <div className="rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-[13px] leading-6 whitespace-pre-wrap break-words shadow-sm">
                                    {mensaje || 'Escribe el mensaje de este paso.'}
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borde pt-4">
                            <button
                                type="button"
                                onClick={restaurar}
                                disabled={!base}
                                className="flex items-center gap-2 text-[13px] text-secundario hover:text-primario disabled:opacity-40"
                            >
                                <RotateCcw size={14} />
                                Restaurar del documento
                            </button>
                            <button
                                type="button"
                                onClick={eliminar}
                                disabled={['M00', 'V00', 'H00', ...pendientes].includes(
                                    nodo.codigo,
                                )}
                                className="flex items-center gap-2 text-[13px] text-red-600 disabled:opacity-30"
                            >
                                <Trash2 size={14} />
                                Eliminar paso
                            </button>
                        </div>
                    </fieldset>
                )}
                {pestana === 'opciones' && (
                    <fieldset disabled={ocupado} className="space-y-4">
                        <p className="text-[13px] leading-5 text-secundario">
                            Cada opción conecta este mensaje con otro paso. Los números se conservan
                            al ocultar turnos.
                        </p>
                        {nodo.opciones.map((opcion, indice) => (
                            <div
                                key={indice}
                                className="space-y-3 rounded-xl border border-borde p-4"
                            >
                                <div className="flex items-end gap-3">
                                    <label className="w-16 shrink-0 text-[12px] font-medium">
                                        Número
                                        <input
                                            aria-label={`Número de opción ${indice + 1}`}
                                            value={opcion.numero}
                                            onChange={(evento) =>
                                                cambiarOpcion(indice, {
                                                    numero: evento.target.value,
                                                })
                                            }
                                            maxLength={2}
                                            className={`${claseCampo} mt-1`}
                                        />
                                    </label>
                                    <label className="min-w-0 flex-1 text-[12px] font-medium">
                                        Texto de la opción
                                        <input
                                            aria-label={`Texto de opción ${indice + 1}`}
                                            value={opcion.etiqueta}
                                            onChange={(evento) =>
                                                cambiarOpcion(indice, {
                                                    etiqueta: evento.target.value,
                                                })
                                            }
                                            maxLength={180}
                                            className={`${claseCampo} mt-1`}
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        aria-label={`Eliminar opción ${indice + 1}`}
                                        onClick={() =>
                                            cambiar({
                                                opciones: nodo.opciones.filter(
                                                    (_, posicion) => posicion !== indice,
                                                ),
                                            })
                                        }
                                        className="mb-1 rounded-lg p-2 text-secundario hover:bg-red-50 hover:text-red-600"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                                <label className="block text-[12px] font-medium">
                                    Ir al paso
                                    <select
                                        aria-label={`Destino de opción ${indice + 1}`}
                                        value={opcion.destino}
                                        onChange={(evento) =>
                                            cambiarOpcion(indice, { destino: evento.target.value })
                                        }
                                        className={`${claseCampo} mt-1`}
                                    >
                                        {!nodos.some((fila) => fila.codigo === opcion.destino) && (
                                            <option value={opcion.destino}>
                                                {codigos[opcion.destino] || opcion.destino} · No
                                                existe
                                            </option>
                                        )}
                                        {nodos.map((fila) => (
                                            <option key={fila.codigo} value={fila.codigo}>
                                                {codigos[fila.codigo]} · {fila.titulo}
                                                {fila.estado !== 'pendiente' &&
                                                !estaPasoHabilitado(fila)
                                                    ? ' · Desactivado'
                                                    : ''}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={() =>
                                cambiar({
                                    opciones: [
                                        ...nodo.opciones,
                                        {
                                            numero: nuevoNumero(),
                                            etiqueta: 'Nueva opción',
                                            destino: 'M00',
                                        },
                                    ],
                                })
                            }
                            disabled={nodo.opciones.length >= 12}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-200 py-3 text-[13px] font-medium text-primario hover:bg-blue-50 disabled:opacity-40"
                        >
                            <Plus size={16} />
                            Agregar opción
                        </button>
                        {(nodo.estado === 'retirado' || nodo.estado === 'pendiente') && (
                            <label className="block text-[13px] font-medium">
                                {nodo.estado === 'retirado'
                                    ? 'Redirigir a'
                                    : 'Continuación tras validar y confirmar (referencia)'}
                                <select
                                    value={
                                        nodo.estado === 'retirado'
                                            ? nodo.redireccion
                                            : nodo.continuacion
                                    }
                                    onChange={(evento) =>
                                        cambiar(
                                            nodo.estado === 'retirado'
                                                ? { redireccion: evento.target.value }
                                                : { continuacion: evento.target.value },
                                        )
                                    }
                                    className={`${claseCampo} mt-2`}
                                >
                                    <option value="">Sin continuación</option>
                                    {nodos
                                        .filter((fila) => fila.codigo !== nodo.codigo)
                                        .map((fila) => (
                                            <option key={fila.codigo} value={fila.codigo}>
                                                {codigos[fila.codigo]} · {fila.titulo}
                                            </option>
                                        ))}
                                </select>
                            </label>
                        )}
                    </fieldset>
                )}
                {pestana === 'referencia' && (
                    <div className="space-y-5">
                        <div>
                            <p className="text-[12px] font-semibold tracking-wider text-secundario uppercase">
                                Word maestro v3 · 04 dic. 2026
                            </p>
                            <h3 className="mt-2 text-sm font-semibold">
                                {referencia?.titulo || 'Paso nuevo'}
                            </h3>
                            <p className="mt-3 text-[13px] leading-6 whitespace-pre-wrap">
                                {presentarCodigos(referencia?.texto, codigos) ||
                                    'Este paso fue añadido desde el editor y no aparece en el documento original.'}
                            </p>
                        </div>
                        <label className="block text-[13px] font-medium">
                            Nota interna del borrador
                            <textarea
                                value={nodo.nota}
                                disabled={ocupado}
                                onChange={(evento) => cambiar({ nota: evento.target.value })}
                                rows={5}
                                maxLength={3000}
                                className={`${claseCampo} mt-2 leading-6`}
                            />
                        </label>
                        <p className="text-[12px] leading-5 text-secundario">
                            Las notas internas y el documento de referencia no se envían por
                            WhatsApp.
                        </p>
                    </div>
                )}
                {pestana === 'prueba' && (
                    <div className="space-y-4">
                        <p className="text-[13px] leading-6 text-secundario">
                            Recorre el borrador con el mismo motor del bot, sin enviar mensajes
                            reales ni guardar una conversación.
                        </p>
                        <button
                            type="button"
                            disabled={probando || ocupado}
                            onClick={() => probar('MENÚ')}
                            className="flex items-center gap-2 rounded-lg bg-primario px-4 py-2.5 text-[13px] font-medium text-white disabled:opacity-40"
                        >
                            <Play size={15} />
                            Probar desde el inicio
                        </button>
                        {simulacion && (
                            <div className="rounded-2xl bg-[#edf4f1] p-4">
                                <span className="mb-3 block text-[12px] font-medium text-secundario">
                                    Paso {presentarCodigos(simulacion.sesion.paso, codigos)}
                                </span>
                                <p className="rounded-xl bg-white p-4 text-[13px] leading-6 whitespace-pre-wrap shadow-sm">
                                    {simulacion.texto}
                                </p>
                            </div>
                        )}
                        {simulacion?.sesion.atencionHumana && (
                            <p
                                role="status"
                                className="rounded-xl bg-blue-50 p-3 text-[13px] leading-6 text-blue-800"
                            >
                                La conversación pasaría a Sin asignar y el bot quedaría pausado. Usa
                                Probar desde el inicio para reiniciar la simulación.
                            </p>
                        )}
                        <form
                            onSubmit={(evento) => {
                                evento.preventDefault()
                                if (mensajePrueba.trim()) {
                                    probar(mensajePrueba)
                                    setMensajePrueba('')
                                }
                            }}
                            className="flex gap-2"
                        >
                            <input
                                aria-label="Respuesta de prueba"
                                disabled={simulacion?.sesion.atencionHumana}
                                value={mensajePrueba}
                                onChange={(evento) => setMensajePrueba(evento.target.value)}
                                maxLength={150}
                                placeholder="Escribe 1, MENÚ, ATRÁS…"
                                className={claseCampo}
                            />
                            <button
                                type="submit"
                                disabled={
                                    probando ||
                                    ocupado ||
                                    simulacion?.sesion.atencionHumana ||
                                    !mensajePrueba.trim()
                                }
                                aria-label="Enviar respuesta de prueba"
                                className="rounded-lg bg-primario px-3 text-white disabled:opacity-40"
                            >
                                <Send size={16} />
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </aside>
    )
}

export default EditorPasoFlujo
