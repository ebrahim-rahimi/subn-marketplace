import { createContext, useContext } from 'react'

export const C = createContext(),
  useC = () => useContext(C)
