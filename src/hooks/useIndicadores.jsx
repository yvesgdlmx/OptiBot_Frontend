import { useContext } from 'react'
import IndicadoresContext from '../context/IndicadoresProvider.jsx'

const useIndicadores = () => useContext(IndicadoresContext)

export default useIndicadores
