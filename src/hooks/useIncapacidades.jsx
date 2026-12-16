import { useContext } from 'react'
import IncapacidadesContext from '../context/IncapacidadesProvider.jsx'

export default function useIncapacidades() {
    return useContext(IncapacidadesContext)
}
