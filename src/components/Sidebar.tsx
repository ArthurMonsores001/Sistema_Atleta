import { useState } from 'react'
import { useApp } from '../store/AppContext.tsx'
import { statusJogador } from '../lib/calculos.ts'
import { ABREV, ordenarElenco, semAcento } from '../lib/format.ts'
import { StatusPip } from './StatusPip.tsx'

interface Props {
  selecionado?: string
  onAbrir: (id: string | null) => void
  onCadastrar: () => void
}

const normalizar = (s: string) => semAcento(s).toLowerCase()

export function Sidebar({ selecionado, onAbrir, onCadastrar }: Props) {
  const { estado } = useApp()
  const [busca, setBusca] = useState('')
  const termo = normalizar(busca.trim())
  const lista = ordenarElenco(estado.jogadores).filter(
    (j) => !termo || normalizar(`${j.nome} ${j.posicao} ${ABREV[j.posicao]} ${j.categoria}`).includes(termo),
  )

  return (
    <aside className="lateral" aria-label="Jogadores">
      <div className="lateral-marca">
        <img className="marca-logo" src="/raia.svg" alt="" />
        Raia
      </div>
      <p className="lateral-titulo">Área de trabalho</p>
      <button
        type="button"
        className={`botao-elenco${selecionado ? '' : ' ativo'}`}
        aria-current={selecionado ? undefined : 'page'}
        onClick={() => onAbrir(null)}
      >
        <svg className="botao-elenco-icone" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
        </svg>
        Visão do elenco
      </button>
      <h2 className="lateral-titulo">Relação de jogadores</h2>
      <label className="sr-only" htmlFor="busca">
        Buscar jogador
      </label>
      <input
        id="busca"
        type="search"
        className="busca"
        placeholder="Nome, posição ou categoria"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
      />
      <ul className="lista-jogadores">
        {lista.map((j) => {
          const ativo = j.id === selecionado
          return (
            <li key={j.id}>
              <button
                type="button"
                className={`item-jogador${ativo ? ' ativo' : ''}`}
                aria-current={ativo ? 'page' : undefined}
                onClick={() => onAbrir(j.id)}
              >
                <span className="item-camisa">{j.camisa}</span>
                <span className="item-info">
                  <span className="item-nome">{j.nome}</span>
                  <span className="item-meta">
                    <span>{ABREV[j.posicao]}</span>
                    <span>{j.categoria}</span>
                  </span>
                </span>
                <StatusPip nivel={statusJogador(j).nivel} />
              </button>
            </li>
          )
        })}
        {lista.length === 0 && <li className="vazio">Nenhum jogador encontrado.</li>}
      </ul>
      <button type="button" className="botao botao-primario largo" onClick={onCadastrar}>
        Cadastrar jogador
      </button>
    </aside>
  )
}
