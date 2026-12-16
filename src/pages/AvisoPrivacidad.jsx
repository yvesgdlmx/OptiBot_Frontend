import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Mail, ShieldCheck } from 'lucide-react'
import Marca from '../components/Marca.jsx'

const secciones = [
    ['responsable', 'Responsable'],
    ['informacion', 'Información que recibimos'],
    ['finalidades', 'Para qué utilizamos la información'],
    ['acceso', 'Acceso y proveedores tecnológicos'],
    ['conservacion', 'Conservación y eliminación'],
    ['solicitudes', 'Solicitudes sobre tus datos personales'],
    ['cambios', 'Cambios al aviso'],
]

function SeccionAviso({ id, titulo, children }) {
    return (
        <section id={id} aria-labelledby={`titulo-${id}`} className="scroll-mt-28 space-y-4">
            <h2 id={`titulo-${id}`} className="text-xl font-semibold tracking-tight text-tinta">
                {titulo}
            </h2>
            <div className="space-y-4 text-base leading-8 text-[#526078]">{children}</div>
        </section>
    )
}

function AvisoPrivacidad() {
    useEffect(() => {
        const tituloAnterior = document.title
        document.title = 'Aviso de privacidad de OptiBot · Optimex'
        return () => {
            document.title = tituloAnterior
        }
    }, [])

    return (
        <div className="min-h-dvh bg-gradient-to-b from-[#edf4ff] via-[#f7faff] to-white">
            <a
                href="#contenido-aviso"
                className="sr-only focus:not-sr-only focus:block focus:bg-white focus:p-4"
            >
                Ir al aviso de privacidad
            </a>
            <header className="sticky top-0 z-10 border-b border-borde bg-white/95 backdrop-blur-sm">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
                    <Link to="/login" aria-label="Optimex, inicio">
                        <Marca />
                    </Link>
                    <Link
                        to="/login"
                        className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-secundario transition hover:bg-suave hover:text-primario"
                    >
                        <ArrowLeft size={16} aria-hidden="true" />
                        Volver al inicio
                    </Link>
                </div>
            </header>

            <main
                id="contenido-aviso"
                className="mx-auto max-w-6xl px-5 pt-10 pb-12 sm:px-8 sm:pt-14"
            >
                <div className="mb-10 max-w-3xl">
                    <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3.5 py-2 text-sm font-medium text-primario">
                        <ShieldCheck size={17} aria-hidden="true" />
                        Privacidad · OptiBot
                    </span>
                    <h1 className="text-3xl font-semibold tracking-tight text-profundo sm:text-4xl">
                        Aviso de privacidad de OptiBot
                    </h1>
                    <p className="mt-4 text-sm leading-6 text-secundario">
                        Última actualización:{' '}
                        <time dateTime="2026-12-10">10 de diciembre de 2026</time>
                    </p>
                </div>

                <div className="grid items-start gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
                    <aside className="sticky top-28 hidden space-y-6 lg:block">
                        <nav
                            aria-label="Contenido del aviso"
                            className="rounded-2xl border border-borde bg-white/75 p-5"
                        >
                            <p className="mb-4 text-[12px] font-semibold tracking-wider text-secundario uppercase">
                                En esta página
                            </p>
                            <ul className="space-y-1">
                                {secciones.map(([id, titulo]) => (
                                    <li key={id}>
                                        <a
                                            href={`#${id}`}
                                            className="block rounded-lg px-2 py-2 text-sm leading-6 text-secundario transition hover:bg-suave hover:text-primario"
                                        >
                                            {titulo}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                        <a
                            href="mailto:miguel.vargas@laboptimex.com"
                            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-primario hover:bg-white"
                        >
                            <Mail size={17} aria-hidden="true" />
                            Contacto de privacidad
                            <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                    </aside>

                    <article
                        aria-label="Aviso de privacidad"
                        className="min-w-0 space-y-9 rounded-2xl border border-borde bg-white p-6 shadow-[0_12px_45px_-28px_#17336533] sm:p-10"
                    >
                        <SeccionAviso id="responsable" titulo="Responsable">
                            <p>
                                Optimex SA de CV, con domicilio en Capulín 1986, Zapopan, código
                                postal 45134, Jalisco, México, es responsable del tratamiento de los
                                datos personales utilizados mediante OptiBot.
                            </p>
                            <p>
                                Para asuntos relacionados con tus datos personales, puedes escribir
                                a{' '}
                                <a
                                    href="mailto:miguel.vargas@laboptimex.com"
                                    className="font-medium break-words text-primario underline decoration-blue-200 underline-offset-4 hover:decoration-primario"
                                >
                                    miguel.vargas@laboptimex.com
                                </a>
                                .
                            </p>
                        </SeccionAviso>

                        <SeccionAviso id="informacion" titulo="Información que recibimos">
                            <p>
                                Al comunicarte con nosotros mediante WhatsApp, podemos recibir tu
                                número telefónico, nombre de perfil, mensajes y la información que
                                voluntariamente proporciones durante la conversación.
                            </p>
                            <p>
                                También registramos información necesaria para dar seguimiento a la
                                atención, como fechas, horarios, identificadores de mensajes,
                                estados de entrega y asignación al personal responsable.
                            </p>
                        </SeccionAviso>

                        <SeccionAviso id="finalidades" titulo="Para qué utilizamos la información">
                            <p>Utilizamos estos datos para:</p>
                            <ul className="list-disc space-y-2 pl-5 marker:text-blue-400">
                                <li>
                                    Proporcionar información sobre vacantes y procesos de
                                    reclutamiento.
                                </li>
                                <li>
                                    Atender consultas y solicitudes dirigidas a Recursos Humanos.
                                </li>
                                <li>
                                    Dar continuidad a las conversaciones mediante personal
                                    autorizado.
                                </li>
                                <li>
                                    Mantener el historial de atención y elaborar indicadores de
                                    desempeño del equipo.
                                </li>
                            </ul>
                            <p>
                                Si eliges notificar una incapacidad, solicitaremos tu consentimiento
                                antes de pedir tu número de empleado, nombre completo y una
                                fotografía JPG del documento, que puede contener datos de salud. Los
                                utilizamos para recibir y dar seguimiento a tu notificación laboral.
                                Para solicitar una constancia laboral, recibimos tu número de
                                nómina, nombre completo y tipo de constancia. Utilizamos estos datos
                                para registrar la solicitud, asignarla al responsable y dar
                                seguimiento a su entrega presencial al interesado en recepción de la
                                empresa.
                            </p>
                        </SeccionAviso>

                        <SeccionAviso id="acceso" titulo="Acceso y proveedores tecnológicos">
                            <p>
                                Las conversaciones son consultadas por reclutadores y
                                administradores autorizados, conforme a sus permisos.
                            </p>
                            <p>
                                Los datos y fotografías de incapacidades tienen acceso separado:
                                solo administradores y el usuario responsable asignado pueden
                                consultarlos en la sección Incapacidades. Las fotografías se
                                almacenan con acceso autenticado en Cloudinary, como proveedor
                                tecnológico. El historial general del chat no muestra los datos
                                capturados ni permite abrir el documento médico.
                            </p>
                            <p>
                                El servicio utiliza WhatsApp de Meta y la infraestructura de
                                alojamiento de Railway para su funcionamiento. El tratamiento
                                realizado por estos proveedores está sujeto a sus condiciones y
                                políticas correspondientes.
                            </p>
                        </SeccionAviso>

                        <SeccionAviso id="conservacion" titulo="Conservación y eliminación">
                            <p>
                                El sistema no elimina automáticamente las conversaciones. Optimex
                                deberá conservarlas mientras resulten necesarias para las
                                finalidades descritas y las obligaciones aplicables, y gestionar su
                                eliminación mediante el procedimiento autorizado cuando corresponda.
                            </p>
                            <p>
                                Las fotografías de incapacidades no tienen eliminación automática.
                                Su conservación está sujeta a la finalidad de atención y a las
                                obligaciones aplicables; puedes solicitar su eliminación o ejercer
                                tus derechos a través del correo de contacto indicado en este aviso.
                            </p>
                            <p>
                                La eliminación de registros del sistema de Optimex no elimina las
                                copias que puedan existir en tu propia cuenta de WhatsApp.
                            </p>
                        </SeccionAviso>

                        <SeccionAviso
                            id="solicitudes"
                            titulo="Solicitudes sobre tus datos personales"
                        >
                            <p>
                                Puedes solicitar acceso, rectificación, cancelación u oposición al
                                tratamiento de tus datos; revocar tu consentimiento o solicitar
                                limitar su uso o divulgación escribiendo a{' '}
                                <a
                                    href="mailto:miguel.vargas@laboptimex.com"
                                    className="font-medium break-words text-primario underline decoration-blue-200 underline-offset-4 hover:decoration-primario"
                                >
                                    miguel.vargas@laboptimex.com
                                </a>
                                .
                            </p>
                            <p>
                                Indica tu nombre, el número desde el que nos contactaste y una
                                descripción de tu solicitud. Cuando corresponda, te indicaremos cómo
                                acreditar tu identidad y completar el trámite. Las solicitudes se
                                atenderán conforme a los requisitos y plazos legales aplicables.
                            </p>
                        </SeccionAviso>

                        <SeccionAviso id="cambios" titulo="Cambios al aviso">
                            <p>
                                Las modificaciones a este aviso se publicarán en esta misma página,
                                indicando su fecha de actualización.
                            </p>
                        </SeccionAviso>
                    </article>
                </div>
            </main>
            <footer className="mx-auto max-w-6xl px-5 pt-2 pb-8 text-sm text-secundario sm:px-8">
                Optimex SA de CV · OptiBot
            </footer>
        </div>
    )
}

export default AvisoPrivacidad
