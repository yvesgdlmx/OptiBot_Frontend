function Marca({ compacta = false, clara = false }) {
    return (
        <div className={`flex items-center gap-2.5 ${clara ? 'text-white' : 'text-tinta'}`}>
            <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${clara ? 'bg-acento text-profundo' : 'bg-primario text-white'}`}
            >
                <svg
                    width="24"
                    height="26"
                    viewBox="0 0 28 30"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <rect x="2" y="2" width="17" height="20" rx="4" />
                    <rect x="9" y="8" width="17" height="20" rx="4" />
                </svg>
            </span>
            {!compacta && (
                <span className="text-xl font-semibold tracking-[-0.8px]">
                    optimex<span className={clara ? 'text-acento' : 'text-primario'}>.</span>
                </span>
            )}
        </div>
    )
}

export default Marca
