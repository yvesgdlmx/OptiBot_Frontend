import { useContext } from 'react'
import ConversacionesContext from '../context/ConversacionesProvider.jsx'

const useConversaciones = () => {
    return useContext(ConversacionesContext)
}

export default useConversaciones
