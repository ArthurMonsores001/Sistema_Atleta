import { useState } from 'react'
import type { Avaliacao, Circunferencia, Densidade, Dobra, EquacaoTMB, Jogador, Protocolo } from '../../types'
import { useApp } from '../../store/AppContext.tsx'
import {
  CIRCUNFERENCIAS,
  DOBRAS,
  diferenca,
  dobrasDoProtocolo,
  resultadoAvaliacao,
  ultimaAvaliacao,
} from '../../lib/calculos.ts'
import {
  FATORES,
  NOME_DENSIDADE,
  NOME_PROTOCOLO,
  NOME_TMB,
  dataBR,
  fmt,
  hojeISO,
  numero,
  texto,
  uid,
} from '../../lib/format.ts'

function formDe(j: Jogador) {
  const u = ultimaAvaliacao(j)
  return {
    data: hojeISO(),
    peso: texto(u?.peso),
    altura: texto(u?.altura),
    cintura: texto(u?.cintura),
    quadril: texto(u?.quadril),
    fator: String(u?.fatorAtividade ?? 1.725),
    protocolo: u?.protocolo ?? ('faulkner' as Protocolo),
    densidade: u?.densidade ?? ('siri' as Densidade),
    tmb: u?.tmb ?? ('cunningham' as EquacaoTMB),
    dobras: Object.fromEntries(DOBRAS.map((d) => [d.chave, texto(u?.dobras[d.chave])])) as Record<Dobra, string>,
    circ: Object.fromEntries(
      CIRCUNFERENCIAS.map((c) => [c.chave, texto(u?.circunferencias?.[c.chave])]),
    ) as Record<Circunferencia, string>,
  }
}

type Form = ReturnType<typeof formDe>

function ladoMenor(direita?: number, esquerda?: number): string {
  const d = diferenca(direita, esquerda)
  if (d == null) return '-'
  if (d === 0) return 'sem diferença'
  return `${fmt(d)} cm, ${direita! < esquerda! ? 'direita' : 'esquerda'} menor`
}

function avaliacaoDe(f: Form): Avaliacao {
  const dobras: Partial<Record<Dobra, number>> = {}
  for (const d of DOBRAS) {
    const v = numero(f.dobras[d.chave])
    if (v != null) dobras[d.chave] = v
  }
  const circunferencias: Partial<Record<Circunferencia, number>> = {}
  for (const c of CIRCUNFERENCIAS) {
    const v = numero(f.circ[c.chave])
    if (v != null && v > 0) circunferencias[c.chave] = v
  }
  return {
    circunferencias,
    id: uid(),
    data: f.data,
    peso: numero(f.peso) ?? 0,
    altura: numero(f.altura) ?? 0,
    cintura: numero(f.cintura),
    quadril: numero(f.quadril),
    protocolo: f.protocolo,
    densidade: f.densidade,
    tmb: f.tmb,
    fatorAtividade: Number(f.fator),
    dobras,
  }
}

export function Antropometria({ jogador: j }: { jogador: Jogador }) {
  const { alterar } = useApp()
  const [f, setF] = useState(() => formDe(j))
  const [aviso, setAviso] = useState('')
  const mudar = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((x) => ({ ...x, [k]: v }))
    setAviso('')
  }
  const ativas = dobrasDoProtocolo(f.protocolo, j.sexo)
  const nova = avaliacaoDe(f)
  const valida = nova.peso > 0 && nova.altura > 0 && !!f.data && !!j.nascimento
  const res = valida ? resultadoAvaliacao(nova, j) : null

  const historico = [...j.avaliacoes].sort((a, b) => a.data.localeCompare(b.data))
  const linhas = historico
    .map((av, i) => {
      const r = resultadoAvaliacao(av, j)
      const anterior = i > 0 ? resultadoAvaliacao(historico[i - 1], j).gordura : null
      return { av, r, variacao: r.gordura != null && anterior != null ? r.gordura - anterior : null }
    })
    .reverse()
  const comCirc = linhas.filter(
    ({ av }) => av.cintura || av.quadril || Object.keys(av.circunferencias ?? {}).length > 0,
  )

  return (
    <>
      <div className="duas-colunas largura-form">
        <form
          className="painel"
          onSubmit={(e) => {
            e.preventDefault()
            if (!valida) return setAviso('Informe a data, o peso e a altura.')
            if (res?.soma == null) return setAviso('Preencha todas as dobras destacadas do protocolo.')
            alterar(j.id, (x) => ({ ...x, avaliacoes: [...x.avaliacoes, nova] }))
            setAviso('Avaliação salva.')
          }}
        >
          <h2>Nova avaliação</h2>
          <div className="grade-form grade-3">
            <label className="campo">
              <span>Data</span>
              <input type="date" value={f.data} max={hojeISO()} onChange={(e) => mudar('data', e.target.value)} required />
            </label>
            <label className="campo">
              <span>Peso (kg)</span>
              <input type="number" step="0.1" min="20" max="200" inputMode="decimal" value={f.peso} onChange={(e) => mudar('peso', e.target.value)} required />
            </label>
            <label className="campo">
              <span>Altura (cm)</span>
              <input type="number" step="0.1" min="100" max="230" inputMode="decimal" value={f.altura} onChange={(e) => mudar('altura', e.target.value)} required />
            </label>
            <label className="campo">
              <span>Cintura (cm)</span>
              <input type="number" step="0.1" min="0" inputMode="decimal" value={f.cintura} onChange={(e) => mudar('cintura', e.target.value)} />
            </label>
            <label className="campo">
              <span>Quadril (cm)</span>
              <input type="number" step="0.1" min="0" inputMode="decimal" value={f.quadril} onChange={(e) => mudar('quadril', e.target.value)} />
            </label>
            <label className="campo">
              <span>Fator de atividade</span>
              <select value={f.fator} onChange={(e) => mudar('fator', e.target.value)}>
                {FATORES.map((x) => (
                  <option key={x.valor} value={String(x.valor)}>
                    {x.nome}
                  </option>
                ))}
              </select>
            </label>
            <label className="campo">
              <span>Protocolo</span>
              <select value={f.protocolo} onChange={(e) => mudar('protocolo', e.target.value as Protocolo)}>
                {(Object.keys(NOME_PROTOCOLO) as Protocolo[]).map((p) => (
                  <option key={p} value={p}>
                    {NOME_PROTOCOLO[p]}
                  </option>
                ))}
              </select>
            </label>
            <label className="campo">
              <span>Densidade</span>
              <select
                value={f.densidade}
                disabled={f.protocolo === 'faulkner'}
                onChange={(e) => mudar('densidade', e.target.value as Densidade)}
              >
                {(Object.keys(NOME_DENSIDADE) as Densidade[]).map((d) => (
                  <option key={d} value={d}>
                    {NOME_DENSIDADE[d]}
                  </option>
                ))}
              </select>
            </label>
            <label className="campo">
              <span>Equação de TMB</span>
              <select value={f.tmb} onChange={(e) => mudar('tmb', e.target.value as EquacaoTMB)}>
                {(Object.keys(NOME_TMB) as EquacaoTMB[]).map((t) => (
                  <option key={t} value={t}>
                    {NOME_TMB[t]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <fieldset className="dobras">
            <legend>Dobras cutâneas (mm)</legend>
            <p className="mute pequeno">As dobras destacadas entram no protocolo escolhido.</p>
            <div className="grade-dobras">
              {DOBRAS.map((d) => {
                const ativa = ativas.includes(d.chave)
                return (
                  <label key={d.chave} className={`campo dobra${ativa ? ' dobra-ativa' : ' dobra-inativa'}`}>
                    <span>{d.nome}</span>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="80"
                      inputMode="decimal"
                      value={f.dobras[d.chave]}
                      required={ativa}
                      onChange={(e) => mudar('dobras', { ...f.dobras, [d.chave]: e.target.value })}
                    />
                  </label>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="dobras">
            <legend>Circunferências (cm)</legend>
            <p className="mute pequeno">Opcionais. Medir os membros dos dois lados ajuda a ver diferenças no retorno de lesão.</p>
            <div className="grade-dobras">
              {CIRCUNFERENCIAS.map((c) => (
                <label key={c.chave} className="campo">
                  <span>{c.nome}</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="200"
                    inputMode="decimal"
                    value={f.circ[c.chave]}
                    onChange={(e) => mudar('circ', { ...f.circ, [c.chave]: e.target.value })}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <div className="acoes acoes-esquerda">
            <button type="submit" className="botao botao-primario">
              Salvar avaliação
            </button>
            <span className="mute" role="status">
              {aviso}
            </span>
          </div>
        </form>

        <section className="painel resultado" aria-live="polite">
          <h2>Resultado</h2>
          <p className="resultado-destaque">
            <span className="numero-grande">{res?.gordura == null ? '-' : `${fmt(res.gordura)}%`}</span>
            <span className="mute">de gordura corporal</span>
          </p>
          <dl className="resumo">
            <dt>Soma das dobras</dt>
            <dd className="num">{res?.soma == null ? '-' : `${fmt(res.soma)} mm`}</dd>
            <dt>IMC</dt>
            <dd className="num">{res ? `${fmt(res.imc)} (${res.classeImc.toLowerCase()})` : '-'}</dd>
            <dt>Massa gorda</dt>
            <dd className="num">{res?.massaGorda == null ? '-' : `${fmt(res.massaGorda)} kg`}</dd>
            <dt>Massa magra</dt>
            <dd className="num">{res?.massaMagra == null ? '-' : `${fmt(res.massaMagra)} kg`}</dd>
            <dt>Relação cintura/quadril</dt>
            <dd className="num">{fmt(res?.rcq, 2)}</dd>
            <dt>Diferença entre as coxas</dt>
            <dd className="num">{ladoMenor(nova.circunferencias?.coxaDireita, nova.circunferencias?.coxaEsquerda)}</dd>
            <dt>Diferença entre as panturrilhas</dt>
            <dd className="num">
              {ladoMenor(nova.circunferencias?.panturrilhaDireita, nova.circunferencias?.panturrilhaEsquerda)}
            </dd>
          </dl>
          <p className="aviso-pequeno">Em jogadores, o IMC tende a superestimar o excesso de peso, porque não separa músculo de gordura.</p>
          <h3>Taxa metabólica basal</h3>
          <ul className="tmbs">
            {(Object.keys(NOME_TMB) as EquacaoTMB[]).map((t) => (
              <li key={t} className={t === f.tmb ? 'tmb-escolhida' : undefined}>
                <span>{NOME_TMB[t]}</span>
                <span className="num">{res ? `${fmt(res.tmbs[t], 0)} kcal` : '-'}</span>
              </li>
            ))}
          </ul>
          <div className="bloco-escuro">
            <span>Gasto energético total</span>
            <span className="numero-grande">{res?.get == null ? '-' : fmt(res.get, 0)}</span>
            <span>kcal por dia, fator {f.fator.replace('.', ',')}</span>
          </div>
        </section>
      </div>

      <section className="painel">
        <h2>Histórico</h2>
        {linhas.length === 0 ? (
          <p className="mute">Nenhuma avaliação registrada.</p>
        ) : (
          <div className="tabela-rolagem">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Data</th>
                  <th className="num">Peso (kg)</th>
                  <th className="num">Soma das dobras (mm)</th>
                  <th className="num">% gordura</th>
                  <th className="num">Massa magra (kg)</th>
                  <th className="num">GET (kcal)</th>
                  <th>Protocolo</th>
                  <th>
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {linhas.map(({ av, r, variacao }) => (
                  <tr key={av.id}>
                    <td>{dataBR(av.data)}</td>
                    <td className="num">{fmt(av.peso)}</td>
                    <td className="num">{fmt(r.soma)}</td>
                    <td className="num">
                      {r.gordura == null ? '-' : `${fmt(r.gordura)}%`}
                      {variacao != null && variacao !== 0 && (
                        <span className={`variacao ${variacao < 0 ? 't-ok' : 't-risco'}`}>
                          {variacao > 0 ? '+' : ''}
                          {fmt(variacao)}
                        </span>
                      )}
                    </td>
                    <td className="num">{fmt(r.massaMagra)}</td>
                    <td className="num">{fmt(r.get, 0)}</td>
                    <td>{NOME_PROTOCOLO[av.protocolo]}</td>
                    <td>
                      <button
                        type="button"
                        className="botao botao-pequeno"
                        onClick={() => alterar(j.id, (x) => ({ ...x, avaliacoes: x.avaliacoes.filter((a) => a.id !== av.id) }))}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {comCirc.length > 0 && (
        <section className="painel">
          <h2>Circunferências por avaliação</h2>
          <div className="tabela-rolagem">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Data</th>
                  <th className="num">Cintura</th>
                  <th className="num">Quadril</th>
                  {CIRCUNFERENCIAS.map((c) => (
                    <th key={c.chave} className="num">
                      {c.nome}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comCirc.map(({ av }) => (
                  <tr key={av.id}>
                    <td>{dataBR(av.data)}</td>
                    <td className="num">{fmt(av.cintura)}</td>
                    <td className="num">{fmt(av.quadril)}</td>
                    {CIRCUNFERENCIAS.map((c) => (
                      <td key={c.chave} className="num">
                        {fmt(av.circunferencias?.[c.chave])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mute pequeno">Valores em centímetros, da avaliação mais recente para a mais antiga.</p>
        </section>
      )}
    </>
  )
}
