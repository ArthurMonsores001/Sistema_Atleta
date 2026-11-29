import type { Nivel } from '../types'

export interface CelulaPlacar {
  rotulo: string
  valor: string
  detalhe?: string
  nivel?: Nivel
}

export function Placar({ celulas }: { celulas: CelulaPlacar[] }) {
  return (
    <dl className="placar">
      {celulas.map((c) => (
        <div className="placar-celula" key={c.rotulo}>
          <dt>{c.rotulo}</dt>
          <dd className={`placar-valor${c.nivel ? ` placar-${c.nivel}` : ''}`}>{c.valor}</dd>
          {c.detalhe && <dd className="placar-detalhe">{c.detalhe}</dd>}
        </div>
      ))}
    </dl>
  )
}
