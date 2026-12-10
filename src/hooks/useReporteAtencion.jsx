import { useContext } from 'react'
import ReporteAtencionContext from '../context/ReporteAtencionProvider.jsx'

const useReporteAtencion = () => useContext(ReporteAtencionContext)

export default useReporteAtencion
