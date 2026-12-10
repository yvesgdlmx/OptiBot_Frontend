function BotonIcono({ icono: Icono, etiqueta, activo = false, className = '', ...propiedades }) {
    return (
        <button
            type="button"
            aria-label={etiqueta}
            title={etiqueta}
            className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors ${activo ? 'bg-suave text-primario' : 'text-secundario hover:bg-slate-100 hover:text-tinta'} ${className}`}
            {...propiedades}
        >
            <Icono size={18} strokeWidth={1.7} aria-hidden="true" />
        </button>
    )
}

export default BotonIcono
