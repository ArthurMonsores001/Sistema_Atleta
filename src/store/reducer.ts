import type { Estado, Jogador, Perfil } from '../types'
import { criarSeed } from '../data/seed.ts'

export type Acao =
  | { tipo: 'restaurar' }
  | { tipo: 'perfil'; perfil: Perfil }
  | { tipo: 'adicionar'; jogador: Jogador }
  | { tipo: 'excluir'; id: string }
  | { tipo: 'alterar'; id: string; fn: (j: Jogador) => Jogador }

export function reducer(estado: Estado, acao: Acao): Estado {
  switch (acao.tipo) {
    case 'restaurar':
      return { ...estado, jogadores: criarSeed() }
    case 'perfil':
      return { ...estado, perfil: acao.perfil }
    case 'adicionar':
      return { ...estado, jogadores: [...estado.jogadores, acao.jogador] }
    case 'excluir':
      return { ...estado, jogadores: estado.jogadores.filter((j) => j.id !== acao.id) }
    case 'alterar':
      return { ...estado, jogadores: estado.jogadores.map((j) => (j.id === acao.id ? acao.fn(j) : j)) }
  }
}
