import { useContext } from 'react'
import FlujoBotContext from '../context/FlujoBotProvider.jsx'

const useFlujoBot = () => useContext(FlujoBotContext)

export default useFlujoBot
