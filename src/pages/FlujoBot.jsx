import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
    Workflow,
    Save,
    Upload,
    Search,
    Plus,
    RefreshCw,
    List,
    GitBranch,
    PanelRightClose,
    PanelRightOpen,
} from 'lucide-react'
import useFlujoBot from '../hooks/useFlujoBot.jsx'
import MapaFlujo from '../components/MapaFlujo.jsx'
import EditorPasoFlujo from '../components/EditorPasoFlujo.jsx'

function FlujoBot() {
    const {
        datos,
        borrador,
        setBorrador,
        cargando,
        ocupado,
        error,
        aviso,
        modificarNodo,
        simulacion,
        probando,
        guardar,
        publicar,
        probar,
        recargar,
    } = useFlujoBot()
    const [seleccionado, setSeleccionado] = useState('M00')
    const [busqueda, setBusqueda] = useState('')
    const [grupo, setGrupo] = useState('Todos')
    const [vista, setVista] = useState('mapa')
    const [mostrarEditor, setMostrarEditor] = useState(true)
    const nodos = borrador?.nodos || []
    const nodo = nodos.find((fila) => fila.codigo === seleccionado) || nodos[0]
    const base = datos?.base.nodos.find((fila) => fila.codigo === nodo?.codigo)
    const cambio = !!datos && JSON.stringify(borrador) !== JSON.stringify(datos.configuracion)
    const grupos = [...new Set(nodos.map((fila) => fila.grupo))]
    const visibles = nodos.filter(
        (fila) =>
            (grupo === 'Todos' || fila.grupo === grupo) &&
            `${fila.codigo} ${fila.titulo} ${fila.texto}`
                .toLocaleLowerCase('es-MX')
                .includes(busqueda.toLocaleLowerCase('es-MX')),
    )
    const controlArea = borrador?.areas.find((fila) => fila.nodo === nodo?.codigo)
    const control = controlArea || borrador?.turnos[nodo?.codigo]
    const seleccionar = (codigo) => {
        setSeleccionado(codigo)
        setMostrarEditor(true)
    }
    const crearPaso = () => {
        let codigo = ''
        for (let numero = 0; numero < 100; numero++) {
            const candidato = `X${String(numero).padStart(2, '0')}`
            if (!nodos.some((fila) => fila.codigo === candidato)) {
                codigo = candidato
                break
            }
        }
        if (!codigo || nodos.length >= 100) {
            return
        }
        const nuevo = {
            codigo,
            titulo: 'Nuevo paso',
            texto: 'Escribe aquí el mensaje que verá la persona.',
            grupo: 'Otros',
            estado: 'activo',
            area: '',
            opciones: [{ numero: '0', etiqueta: 'Menú principal', destino: 'M00' }],
            pie: '',
            nota: '',
            redireccion: '',
            continuacion: '',
            avisoNoDisponible: '',
        }
        setBorrador((anterior) => ({ ...anterior, nodos: [...anterior.nodos, nuevo] }))
        seleccionar(codigo)
    }
    const problemas = nodos.flatMap((fila) =>
        fila.opciones
            .filter((opcion) => !nodos.some((destino) => destino.codigo === opcion.destino))
            .map((opcion) => `${fila.codigo} → ${opcion.destino} no existe`),
    )

    return (
        <main className="fondo-lateral flex h-full min-h-0 flex-col overflow-hidden">
            <header className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-borde bg-white px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                    <span className="rounded-xl bg-suave p-2.5 text-primario">
                        <Workflow size={21} />
                    </span>
                    <div>
                        <h1 className="text-base font-semibold">Flujo de OptiBot</h1>
                        <p className="mt-1 text-[13px] text-secundario">
                            Diseña los mensajes y revisa cada recorrido
                        </p>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <span
                        className={`mr-2 rounded-full px-3 py-1.5 text-[12px] font-medium ${cambio ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-primario'}`}
                    >
                        {cambio
                            ? 'Cambios sin guardar'
                            : datos?.revision && datos.pendientePublicar
                              ? 'Borrador por publicar'
                              : datos?.version
                                ? `Publicado · v${datos.version}`
                                : 'Versión inicial'}
                    </span>
                    <button
                        type="button"
                        onClick={recargar}
                        disabled={ocupado || cambio}
                        aria-label="Recargar flujo"
                        className="rounded-lg border border-borde bg-white p-2.5 text-secundario hover:bg-suave disabled:opacity-30"
                    >
                        <RefreshCw size={16} />
                    </button>
                    {cambio && (
                        <button
                            type="button"
                            disabled={ocupado}
                            onClick={() => setBorrador(structuredClone(datos.configuracion))}
                            className="px-2 py-2 text-[13px] text-secundario hover:text-primario"
                        >
                            Descartar cambios
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={guardar}
                        disabled={
                            cargando || ocupado || !borrador || (!cambio && datos?.revision > 0)
                        }
                        className="flex items-center gap-2 rounded-lg border border-borde bg-white px-4 py-2.5 text-[13px] font-medium hover:bg-suave disabled:opacity-40"
                    >
                        <Save size={16} />
                        {ocupado ? 'Procesando…' : 'Guardar borrador'}
                    </button>
                    <button
                        type="button"
                        onClick={publicar}
                        disabled={
                            cargando ||
                            ocupado ||
                            cambio ||
                            !datos?.revision ||
                            !datos?.pendientePublicar ||
                            problemas.length > 0
                        }
                        className="flex items-center gap-2 rounded-lg bg-primario px-4 py-2.5 text-[13px] font-medium text-white hover:bg-blue-700 disabled:opacity-40"
                    >
                        <Upload size={16} />
                        Publicar cambios
                    </button>
                </div>
            </header>
            {(error || aviso || problemas.length > 0) && (
                <div
                    role={error || problemas.length ? 'alert' : 'status'}
                    className={`shrink-0 px-5 py-3 text-[13px] ${error || problemas.length ? 'border-b border-amber-100 bg-amber-50 text-amber-900' : 'border-b border-blue-100 bg-blue-50 text-profundo'}`}
                >
                    {error || (problemas.length ? problemas.slice(0, 3).join(' · ') : aviso)}
                    {error && (
                        <button
                            type="button"
                            onClick={recargar}
                            disabled={cambio}
                            className="ml-3 underline disabled:opacity-40"
                        >
                            Recargar
                        </button>
                    )}
                </div>
            )}
            {cargando ? (
                <p role="status" className="p-8 text-sm text-secundario">
                    Cargando el flujo completo…
                </p>
            ) : (
                borrador && (
                    <div className="relative flex min-h-0 flex-1 overflow-hidden">
                        <aside
                            aria-label="Pasos del flujo"
                            className="flex w-[210px] shrink-0 flex-col border-r border-borde bg-white/65 max-lg:hidden"
                        >
                            <div className="space-y-3 border-b border-borde p-4">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-[13px] font-semibold">Todos los pasos</h2>
                                    <span className="rounded-md bg-blue-50 px-2 py-1 text-[12px] text-primario">
                                        {nodos.length}
                                    </span>
                                </div>
                                <label className="flex items-center gap-2 rounded-lg border border-borde bg-white px-2.5 py-2 text-secundario">
                                    <Search size={14} />
                                    <input
                                        aria-label="Buscar paso"
                                        value={busqueda}
                                        onChange={(evento) => setBusqueda(evento.target.value)}
                                        placeholder="Buscar paso…"
                                        className="min-w-0 w-full bg-transparent text-[13px] text-tinta outline-none"
                                    />
                                </label>
                                <select
                                    aria-label="Filtrar grupo"
                                    value={grupo}
                                    onChange={(evento) => setGrupo(evento.target.value)}
                                    className="w-full rounded-lg border border-borde bg-white px-2 py-2 text-[13px]"
                                >
                                    <option>Todos</option>
                                    {grupos.map((nombre) => (
                                        <option key={nombre}>{nombre}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="min-h-0 flex-1 overflow-y-auto p-2">
                                {visibles.map((fila) => (
                                    <button
                                        key={fila.codigo}
                                        type="button"
                                        data-codigo={fila.codigo}
                                        onClick={() => seleccionar(fila.codigo)}
                                        className={`mb-1 flex w-full items-center gap-2.5 rounded-xl p-3 text-left ${fila.codigo === nodo?.codigo ? 'border border-blue-100 bg-white shadow-sm' : 'border border-transparent hover:bg-white/70'}`}
                                    >
                                        <span
                                            className={`size-1.5 shrink-0 rounded-full ${fila.estado === 'pendiente' ? 'bg-amber-400' : fila.estado === 'retirado' ? 'bg-slate-300' : 'bg-primario'}`}
                                        />
                                        <span className="min-w-0">
                                            <span className="block text-[12px] font-medium text-primario">
                                                {fila.codigo}
                                            </span>
                                            <span className="mt-0.5 block truncate text-[13px]">
                                                {fila.titulo}
                                            </span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={crearPaso}
                                disabled={ocupado || nodos.length >= 100}
                                className="m-3 flex items-center justify-center gap-2 rounded-xl border border-blue-100 bg-white py-3 text-[13px] font-medium text-primario hover:bg-blue-50 disabled:opacity-40"
                            >
                                <Plus size={16} />
                                Agregar paso
                            </button>
                        </aside>
                        <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-borde bg-white/80 px-4 py-3">
                                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                                    {[
                                        ['mapa', 'Mapa visual', GitBranch],
                                        ['lista', 'Listado', List],
                                    ].map(([valor, nombre, Icono]) => (
                                        <button
                                            key={valor}
                                            type="button"
                                            onClick={() => setVista(valor)}
                                            className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-[12px] font-medium ${vista === valor ? 'bg-white text-primario shadow-sm' : 'text-secundario'}`}
                                        >
                                            <Icono size={14} />
                                            {nombre}
                                        </button>
                                    ))}
                                </div>
                                <div className="flex items-center gap-2">
                                    <Link
                                        to="/panel/conversaciones"
                                        className="mr-2 text-[13px] text-primario sm:hidden"
                                    >
                                        Conversaciones
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={crearPaso}
                                        disabled={ocupado}
                                        aria-label="Agregar paso"
                                        className="rounded-lg p-2 text-primario lg:hidden"
                                    >
                                        <Plus size={17} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setMostrarEditor((valor) => !valor)}
                                        aria-label={
                                            mostrarEditor ? 'Ocultar editor' : 'Mostrar editor'
                                        }
                                        className="rounded-lg p-2 text-secundario hover:bg-suave"
                                    >
                                        {mostrarEditor ? (
                                            <PanelRightClose size={17} />
                                        ) : (
                                            <PanelRightOpen size={17} />
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div className="min-h-0 flex-1 overflow-hidden">
                                {vista === 'mapa' ? (
                                    <MapaFlujo
                                        nodos={nodos}
                                        seleccionado={nodo?.codigo}
                                        seleccionar={seleccionar}
                                    />
                                ) : (
                                    <div className="h-full overflow-y-auto p-5">
                                        <div className="grid gap-3 xl:grid-cols-2">
                                            {nodos.map((fila) => (
                                                <button
                                                    key={fila.codigo}
                                                    type="button"
                                                    onClick={() => seleccionar(fila.codigo)}
                                                    className={`rounded-2xl border bg-white p-4 text-left shadow-sm ${fila.codigo === nodo?.codigo ? 'border-primario' : 'border-borde'}`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[12px] font-semibold text-primario">
                                                            {fila.codigo} · {fila.grupo}
                                                        </span>
                                                        <span className="text-[12px] text-secundario">
                                                            {fila.estado}
                                                        </span>
                                                    </div>
                                                    <h3 className="mt-2 text-sm font-semibold">
                                                        {fila.titulo}
                                                    </h3>
                                                    <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-secundario">
                                                        {fila.texto}
                                                    </p>
                                                    <p className="mt-3 text-[12px] text-secundario">
                                                        {fila.opciones.length} opciones
                                                    </p>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>
                        {nodo && mostrarEditor && (
                            <div className="h-full min-h-0 w-[390px] shrink-0 max-xl:w-[350px] max-md:absolute max-md:inset-0 max-md:z-20 max-md:h-auto max-md:w-full max-md:shadow-xl">
                                <EditorPasoFlujo
                                    key={nodo.codigo}
                                    cerrar={() => setMostrarEditor(false)}
                                    nodo={nodo}
                                    nodos={nodos}
                                    cambiar={(cambios) => modificarNodo(nodo.codigo, cambios)}
                                    referencia={datos.documento[nodo.codigo]}
                                    base={base}
                                    ocupado={ocupado}
                                    control={control}
                                    cambiarControl={(valor) =>
                                        setBorrador((anterior) =>
                                            controlArea
                                                ? {
                                                      ...anterior,
                                                      areas: anterior.areas.map((area) =>
                                                          area.nodo === nodo.codigo ? valor : area,
                                                      ),
                                                  }
                                                : {
                                                      ...anterior,
                                                      turnos: {
                                                          ...anterior.turnos,
                                                          [nodo.codigo]: valor,
                                                      },
                                                  },
                                        )
                                    }
                                    eliminar={() => {
                                        setBorrador((anterior) => ({
                                            ...anterior,
                                            nodos: anterior.nodos.filter(
                                                (fila) => fila.codigo !== nodo.codigo,
                                            ),
                                        }))
                                        setSeleccionado('M00')
                                    }}
                                    restaurar={() =>
                                        modificarNodo(nodo.codigo, structuredClone(base))
                                    }
                                    probar={probar}
                                    simulacion={simulacion}
                                    probando={probando}
                                />
                            </div>
                        )}
                    </div>
                )
            )}
        </main>
    )
}

export default FlujoBot
