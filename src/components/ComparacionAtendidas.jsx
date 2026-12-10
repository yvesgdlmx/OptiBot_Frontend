function ComparacionAtendidas({ cantidad, maximo }) {
    const porcentaje = maximo > 0 ? Math.round((cantidad / maximo) * 100) : 0
    const referencia = Number(maximo).toLocaleString('es-MX')
    const descripcion =
        maximo > 0
            ? `${cantidad} atendidas: ${porcentaje}% del mayor valor de esta tabla, ${referencia}. El gris completa la escala de comparación.`
            : 'Sin actividad registrada en esta tabla'

    return (
        <div className="w-32 space-y-2" title={descripcion}>
            <div className="flex items-center justify-between gap-3">
                <span className="text-base font-semibold tracking-tight text-tinta tabular-nums">
                    {Number(cantidad).toLocaleString('es-MX')}
                </span>
                <span
                    className={`rounded-md px-2 py-0.5 text-[13px] font-medium tabular-nums ${cantidad > 0 ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-secundario'}`}
                >
                    {porcentaje}%
                </span>
            </div>
            <div
                role="meter"
                aria-label="Comparación de conversaciones atendidas"
                aria-valuemin={0}
                aria-valuemax={maximo || 1}
                aria-valuenow={cantidad}
                aria-valuetext={descripcion}
                className="h-2.5 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/60 ring-inset"
            >
                <span
                    className="block h-full rounded-full bg-gradient-to-r from-blue-400 to-blue-600"
                    style={{ width: `${porcentaje}%` }}
                />
            </div>
            <p className="text-[13px] leading-4 text-secundario">
                {maximo > 0 ? `Referencia: ${referencia}` : 'Sin actividad'}
            </p>
        </div>
    )
}

export default ComparacionAtendidas
