import { useState } from 'react'
import type { ConsultaPsi, Jogador, TipoConsulta } from '../../types'
import { useApp } from '../../store/AppContext.tsx'
import { TIPOS_CONSULTA, dataBR, hojeISO, uid } from '../../lib/format.ts'

const ESCALAS = [
  ['humor', 'Humor'],
  ['ansiedade', 'Ansiedade'],
  ['confianca', 'Confiança'],
  ['motivacao', 'Motivação'],
] as const

const VAZIO = {
  data: hojeISO(),
  tipo: 'Acompanhamento' as TipoConsulta,
  humor: 3,
  ansiedade: 3,
  confianca: 3,
  motivacao: 3,
  notas: '',
}

export function Psicologia({ jogador: j, onPedirPsicologo }: { jogador: Jogador; onPedirPsicologo: () => void }) {
  const { estado, alterar } = useApp()
  const [f, setF] = useState(VAZIO)
  const [aviso, setAviso] = useState('')

  if (estado.perfil !== 'psicologo') {
    return (
      <section className="painel bloqueio">
        <h2>Área restrita ao psicólogo</h2>
        <p className="mute">As notas das consultas são dados sensíveis e só aparecem para o perfil Psicólogo.</p>
        <button type="button" className="botao botao-primario" onClick={onPedirPsicologo}>
          Entrar como psicólogo
        </button>
      </section>
    )
  }

  const consultas = [...j.consultas].sort((a, b) => b.data.localeCompare(a.data))

  return (
    <div className="duas-colunas largura-form">
      <form
        className="painel"
        onSubmit={(e) => {
          e.preventDefault()
          if (!f.data) return setAviso('Informe a data da consulta.')
          const consulta: ConsultaPsi = { id: uid(), ...f, notas: f.notas.trim() }
          alterar(j.id, (x) => ({ ...x, consultas: [...x.consultas, consulta] }))
          setF({ ...VAZIO, data: f.data })
          setAviso('Consulta registrada.')
        }}
      >
        <h2>Registrar consulta</h2>
        <div className="grade-form">
          <label className="campo">
            <span>Data</span>
            <input type="date" value={f.data} max={hojeISO()} onChange={(e) => setF({ ...f, data: e.target.value })} required />
          </label>
          <label className="campo">
            <span>Tipo</span>
            <select value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value as TipoConsulta })}>
              {TIPOS_CONSULTA.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          {ESCALAS.map(([k, nome]) => (
            <label key={k} className="campo">
              <span>{nome}</span>
              <select value={f[k]} onChange={(e) => setF({ ...f, [k]: Number(e.target.value) })}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <label className="campo col-2">
            <span>Notas</span>
            <textarea rows={5} maxLength={4000} value={f.notas} onChange={(e) => setF({ ...f, notas: e.target.value })} />
          </label>
        </div>
        <p className="mute pequeno">Escalas de 1 a 5. As notas só aparecem para o perfil Psicólogo.</p>
        <div className="acoes acoes-esquerda">
          <button type="submit" className="botao botao-primario">
            Registrar consulta
          </button>
          <span className="mute" role="status">
            {aviso}
          </span>
        </div>
      </form>

      <section className="painel">
        <h2>Consultas anteriores</h2>
        {consultas.length === 0 ? (
          <p className="mute">Nenhuma consulta registrada.</p>
        ) : (
          <ul className="consultas">
            {consultas.map((c) => (
              <li key={c.id} className="consulta">
                <div className="consulta-topo">
                  <strong>{dataBR(c.data)}</strong>
                  <span className="mute">{c.tipo}</span>
                </div>
                <dl className="escalas">
                  {ESCALAS.map(([k, nome]) => (
                    <div key={k}>
                      <dt>{nome}</dt>
                      <dd className="num">{c[k]} de 5</dd>
                    </div>
                  ))}
                </dl>
                {c.notas && <p className="consulta-notas">{c.notas}</p>}
                <button
                  type="button"
                  className="botao botao-pequeno"
                  onClick={() => alterar(j.id, (x) => ({ ...x, consultas: x.consultas.filter((y) => y.id !== c.id) }))}
                >
                  Excluir
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
