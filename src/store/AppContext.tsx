import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import type { Estado, Jogador } from '../types'
import { criarSeed } from '../data/seed.ts'
import { reducer, type Acao } from './reducer.ts'

const CHAVE = 'raia-v1'

function carregar(): Estado {
  try {
    const bruto = localStorage.getItem(CHAVE)
    if (bruto) {
      const dados = JSON.parse(bruto)
      if (Array.isArray(dados?.jogadores)) {
        return { jogadores: dados.jogadores, perfil: dados.perfil === 'preparador' ? 'preparador' : 'nutricionista' }
      }
    }
  } catch {
    localStorage.removeItem(CHAVE)
  }
  return { jogadores: criarSeed(), perfil: 'nutricionista' }
}

interface Contexto {
  estado: Estado
  dispatch: Dispatch<Acao>
  alterar: (id: string, fn: (j: Jogador) => Jogador) => void
}

const AppContext = createContext<Contexto | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [estado, dispatch] = useReducer(reducer, undefined, carregar)

  useEffect(() => {
    const perfil = estado.perfil === 'psicologo' ? 'nutricionista' : estado.perfil
    localStorage.setItem(CHAVE, JSON.stringify({ jogadores: estado.jogadores, perfil }))
  }, [estado])

  const alterar = useCallback((id: string, fn: (j: Jogador) => Jogador) => dispatch({ tipo: 'alterar', id, fn }), [])
  const valor = useMemo(() => ({ estado, dispatch, alterar }), [estado, alterar])

  return <AppContext.Provider value={valor}>{children}</AppContext.Provider>
}

export function useApp(): Contexto {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp fora do AppProvider')
  return ctx
}
