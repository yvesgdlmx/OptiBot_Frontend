import { useContext } from 'react'
import ConstanciasContext from '../context/ConstanciasProvider.jsx'

export default function useConstancias() {
    return useContext(ConstanciasContext)
}
