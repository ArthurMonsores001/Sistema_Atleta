import { useRef, useState, type KeyboardEvent } from 'react'
import type { Jogador as TJogador, Perfil } from '../types'
import { useApp } from '../store/AppContext.tsx'
import { idadeEm, statusJogador } from '../lib/calculos.ts'
import { StatusPip } from '../components/StatusPip.tsx'
import { hojeISO } from '../lib/format.ts'
import { Perfil as AbaPerfil } from './abas/Perfil.tsx'
import { Antropometria } from './abas/Antropometria.tsx'
import { Dieta } from './abas/Dieta.tsx'
import { Desempenho } from './abas/Desempenho.tsx'
import { Psicologia } from './abas/Psicologia.tsx'

type Aba = 'perfil' | 'antropometria' | 'dieta' | 'desempenho' | 'psicologia'

const NOMES: Record<Aba, string> = {
  perfil: 'Perfil',
  antropometria: 'Antropometria',
  dieta: 'Dieta',
  desempenho: 'Desempenho',
  psicologia: 'Psicologia',
}

const ABAS: Record<Perfil, Aba[]> = {
  nutricionista: ['perfil', 'antropometria', 'dieta', 'desempenho', 'psicologia'],
  preparador: ['perfil', 'antropometria', 'desempenho', 'psicologia'],
  psicologo: ['perfil', 'psicologia'],
}

interface Props {
  jogador: TJogador
  onPedirPsicologo: () => void
  onExcluido: () => void
}

export function Jogador({ jogador: j, onPedirPsicologo, onExcluido }: Props) {
  const { estado } = useApp()
  const abas = ABAS[estado.perfil]
  const [escolhida, setEscolhida] = useState<Aba>('perfil')
  const aba = abas.includes(escolhida) ? escolhida : 'perfil'
  const botoes = useRef<Partial<Record<Aba, HTMLButtonElement | null>>>({})
  const idade = j.nascimento ? idadeEm(j.nascimento, hojeISO()) : null
  const status = statusJogador(j)

  function teclado(e: KeyboardEvent) {
    const i = abas.indexOf(aba)
    const destino =
      e.key === 'ArrowRight'
        ? abas[(i + 1) % abas.length]
        : e.key === 'ArrowLeft'
          ? abas[(i - 1 + abas.length) % abas.length]
          : e.key === 'Home'
            ? abas[0]
            : e.key === 'End'
              ? abas[abas.length - 1]
              : null
    if (!destino) return
    e.preventDefault()
    setEscolhida(destino)
    botoes.current[destino]?.focus()
  }

  return (
    <>
      <div className="ficha-topo">
        <span className="selo" aria-label={`Camisa ${j.camisa}`}>
          {j.camisa || '-'}
        </span>
        <div className="ficha-texto">
          <h1>{j.nome}</h1>
          <p className="ficha-dados">
            <span>{j.posicao}</span>
            <span>{j.categoria}</span>
            {idade != null && <span>{idade} anos</span>}
            <span>Pé {j.pe.toLowerCase()}</span>
          </p>
        </div>
        <span className={`chip-status chip-${status.nivel}`}>
          <StatusPip nivel={status.nivel} comTexto />
        </span>
      </div>

      <div className="abas" role="tablist" aria-label="Seções do jogador" onKeyDown={teclado}>
        {abas.map((a) => {
          const restrita = a === 'psicologia' && estado.perfil !== 'psicologo'
          return (
            <button
              key={a}
              ref={(el) => {
                botoes.current[a] = el
              }}
              type="button"
              role="tab"
              id={`aba-${a}`}
              aria-selected={a === aba}
              aria-controls="painel-aba"
              tabIndex={a === aba ? 0 : -1}
              className={`aba${restrita ? ' aba-restrita' : ''}`}
              onClick={() => setEscolhida(a)}
            >
              {NOMES[a]}
              {restrita && <span className="aba-cadeado"> (restrita)</span>}
            </button>
          )
        })}
      </div>

      <div role="tabpanel" id="painel-aba" aria-labelledby={`aba-${aba}`} className="painel-aba">
        {aba === 'perfil' && <AbaPerfil jogador={j} onExcluido={onExcluido} />}
        {aba === 'antropometria' && <Antropometria jogador={j} />}
        {aba === 'dieta' && <Dieta jogador={j} />}
        {aba === 'desempenho' && <Desempenho jogador={j} />}
        {aba === 'psicologia' && <Psicologia jogador={j} onPedirPsicologo={onPedirPsicologo} />}
      </div>
    </>
  )
}
