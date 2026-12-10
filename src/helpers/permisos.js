export const obtenerRutaInicio = (rol) =>
    rol === 'programador' ? '/panel/eliminaciones' : '/panel/conversaciones'

export const puedeAccederConversaciones = (rol) => ['admin', 'reclutador'].includes(rol)
