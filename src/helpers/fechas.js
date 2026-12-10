export function formatearHora(fecha) {
    return fecha
        ? new Intl.DateTimeFormat('es-MX', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
          }).format(new Date(fecha))
        : ''
}

export function formatearFecha(fecha) {
    return fecha
        ? new Intl.DateTimeFormat('es-MX', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
          }).format(new Date(fecha))
        : ''
}
