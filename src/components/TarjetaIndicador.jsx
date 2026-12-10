function TarjetaIndicador({ titulo, valor, descripcion, icono: Icono }) {
    return (
        <article className="rounded-2xl border border-borde bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-sm font-medium text-secundario">{titulo}</h2>
                <span className="rounded-xl bg-suave p-2.5 text-primario">
                    <Icono size={19} />
                </span>
            </div>
            <p className="text-3xl font-semibold tracking-tight tabular-nums text-tinta">{valor}</p>
            <p className="mt-3 text-[13px] leading-5 text-secundario">{descripcion}</p>
        </article>
    )
}

export default TarjetaIndicador
