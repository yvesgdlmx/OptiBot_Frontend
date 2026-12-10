import { useContext } from 'react'
import EliminacionesContext from '../context/EliminacionesProvider.jsx'

const useEliminaciones = () => useContext(EliminacionesContext)
export default useEliminaciones
