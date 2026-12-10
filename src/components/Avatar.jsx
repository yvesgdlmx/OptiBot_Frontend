const colores = {
    marca: 'bg-suave text-profundo',
    verde: 'bg-[#dceee5] text-[#37745b]',
    violeta: 'bg-[#ece5f8] text-[#6d4aa2]',
    durazno: 'bg-[#f9e5d9] text-[#994c27]',
    azul: 'bg-[#dfecf8] text-[#315f97]',
    rosa: 'bg-[#f7e1e9] text-[#963f63]',
    ambar: 'bg-[#fbefcf] text-[#855418]',
    turquesa: 'bg-[#dbf0f2] text-[#176574]',
    indigo: 'bg-[#e7e7fb] text-[#4c4494]',
}

const paletaContactos = [
    'violeta',
    'durazno',
    'verde',
    'rosa',
    'azul',
    'ambar',
    'turquesa',
    'indigo',
]

function obtenerColorContacto(identificador) {
    // El mismo identificador conserva su color al recargar, filtrar o cambiar de vista.
    const indice = Array.from(String(identificador)).reduce(
        (acumulado, caracter) => (acumulado * 31 + caracter.charCodeAt(0)) % paletaContactos.length,
        0,
    )

    return paletaContactos[indice]
}

function Avatar({ nombre, identificador, color, grande = false, conectado = false }) {
    const colorAvatar = color || (identificador ? obtenerColorContacto(identificador) : 'marca')
    const iniciales = nombre
        .split(' ')
        .slice(0, 2)
        .map((parte) => parte[0])
        .join('')

    return (
        <span
            className={`relative inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${colores[colorAvatar] ?? colores.marca} ${grande ? 'size-14 text-lg' : 'size-10 text-[13px]'}`}
            aria-label={nombre}
        >
            {iniciales}
            {conectado && (
                <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white bg-primario" />
            )}
        </span>
    )
}

export default Avatar
