import { BellDot, Check, MessageCircle, UserRound } from 'lucide-react'

function BienvenidaConversaciones() {
    return (
        <section
            aria-labelledby="titulo-bienvenida-conversaciones"
            className="min-h-0 flex-1 overflow-y-auto bg-[#f8faff]"
        >
            <div className="flex min-h-full flex-col items-center justify-center px-7 py-10 text-center">
                <div
                    aria-hidden="true"
                    className="pointer-events-none relative mb-8 h-44 w-60 shrink-0"
                >
                    <div className="absolute inset-y-0 left-8 size-44 rounded-full bg-linear-to-tr from-blue-100/80 via-blue-50 to-white ring-1 ring-blue-100/60" />
                    <span className="absolute top-5 left-5 size-2 rounded-full bg-blue-200" />
                    <span className="absolute right-3 bottom-8 size-2.5 rounded-full bg-blue-200/80" />
                    <div className="absolute top-9 left-1 flex w-44 -rotate-6 items-center gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-[0_8px_25px_#1e3a8a08]">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-400">
                            <UserRound size={19} strokeWidth={1.6} />
                        </span>
                        <div className="flex-1 space-y-2">
                            <div className="h-2 w-16 rounded-full bg-blue-100" />
                            <div className="h-1.5 w-full rounded-full bg-slate-100" />
                            <div className="h-1.5 w-12 rounded-full bg-slate-100" />
                        </div>
                    </div>
                    <div className="absolute right-2 bottom-5 flex w-40 rotate-3 items-center gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-[0_8px_25px_#1e3a8a08]">
                        <div className="flex-1 space-y-2">
                            <div className="h-2 w-full rounded-full bg-blue-100" />
                            <div className="h-1.5 w-14 rounded-full bg-blue-50" />
                        </div>
                        <span className="flex size-6 items-center justify-center rounded-full bg-suave text-primario">
                            <Check size={14} strokeWidth={2} />
                        </span>
                    </div>
                    <span className="absolute top-4 right-3 flex size-12 items-center justify-center rounded-2xl bg-primario text-white shadow-[0_6px_20px_#2563eb20]">
                        <MessageCircle size={25} strokeWidth={1.6} />
                    </span>
                </div>
                <p className="mb-3 text-[13px] font-semibold tracking-[0.12em] text-primario uppercase">
                    Tu espacio de atención
                </p>
                <h2
                    id="titulo-bienvenida-conversaciones"
                    className="max-w-md text-2xl font-semibold tracking-tight text-tinta"
                >
                    Selecciona una conversación
                </h2>
                <p className="mt-3 max-w-[380px] text-sm leading-6 text-secundario">
                    Elige un chat de la lista para leer los mensajes y acompañar a cada candidato en
                    su proceso.
                </p>
                <div className="mt-7 flex max-w-[390px] items-start gap-2.5 rounded-xl border border-blue-100/80 bg-white/80 px-4 py-3.5 text-left">
                    <BellDot
                        size={18}
                        className="mt-0.5 shrink-0 text-primario"
                        strokeWidth={1.7}
                    />
                    <p className="text-[13px] leading-5 text-secundario">
                        Los mensajes nuevos seguirán marcados hasta que abras su conversación.
                    </p>
                </div>
            </div>
        </section>
    )
}

export default BienvenidaConversaciones
