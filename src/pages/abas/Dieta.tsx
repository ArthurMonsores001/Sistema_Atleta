import { useState } from 'react'
import type { DiaDieta, Dieta as TDieta, Jogador, Refeicao } from '../../types'
import { useApp } from '../../store/AppContext.tsx'
import {
  ML_POR_KG,
  analiseMacros,
  ordenarSessoes,
  resultadoAvaliacao,
  sugestaoAgua,
  totaisItens,
  ultimaAvaliacao,
} from '../../lib/calculos.ts'
import { NOME_DIA, dataBR, fmt, numero, ordenarRefeicoes, texto, uid } from '../../lib/format.ts'
import { ConfirmButton } from '../../components/ConfirmButton.tsx'

type Alterar = (fn: (d: TDieta) => TDieta) => void

const ITEM_VAZIO = { alimento: '', quantidade: '', kcal: '', p: '', c: '', g: '' }

function BlocoRefeicao({ r, mudarDieta }: { r: Refeicao; mudarDieta: Alterar }) {
  const [novo, setNovo] = useState(ITEM_VAZIO)
  const [erro, setErro] = useState('')
  const t = totaisItens(r.itens)
  const mudar = (fn: (x: Refeicao) => Refeicao) =>
    mudarDieta((d) => ({ ...d, refeicoes: d.refeicoes.map((x) => (x.id === r.id ? fn(x) : x)) }))

  return (
    <article className="refeicao">
      <header className="refeicao-topo">
        <input
          type="time"
          className="refeicao-hora"
          aria-label={`Horário da refeição ${r.nome}`}
          value={r.hora}
          onChange={(e) => mudar((x) => ({ ...x, hora: e.target.value }))}
        />
        <input
          className="refeicao-nome"
          aria-label="Nome da refeição"
          value={r.nome}
          onChange={(e) => mudar((x) => ({ ...x, nome: e.target.value }))}
        />
        <span className="refeicao-kcal num">{fmt(t.kcal, 0)} kcal</span>
        <span className="refeicao-macros mute">
          P {fmt(t.p, 0)} g, C {fmt(t.c, 0)} g, G {fmt(t.g, 0)} g
        </span>
      </header>

      {r.itens.length === 0 ? (
        <p className="mute pequeno">Nenhum alimento nesta refeição.</p>
      ) : (
        <div className="tabela-rolagem">
          <table className="tabela tabela-compacta">
            <thead>
              <tr>
                <th>Alimento</th>
                <th>Quantidade</th>
                <th className="num">kcal</th>
                <th className="num">P (g)</th>
                <th className="num">C (g)</th>
                <th className="num">G (g)</th>
                <th>
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {r.itens.map((i) => (
                <tr key={i.id}>
                  <td>{i.alimento}</td>
                  <td>{i.quantidade}</td>
                  <td className="num">{fmt(i.kcal, 0)}</td>
                  <td className="num">{fmt(i.p, 0)}</td>
                  <td className="num">{fmt(i.c, 0)}</td>
                  <td className="num">{fmt(i.g, 0)}</td>
                  <td>
                    <button
                      type="button"
                      className="botao botao-pequeno"
                      onClick={() => mudar((x) => ({ ...x, itens: x.itens.filter((y) => y.id !== i.id) }))}
                    >
                      Remover
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="refeicao-rodape">
        <details className="recolhivel">
          <summary>Adicionar alimento</summary>
          <form
            className="grade-form grade-alimento"
            onSubmit={(e) => {
              e.preventDefault()
              const alimento = novo.alimento.trim()
              const kcal = numero(novo.kcal)
              if (!alimento || kcal == null || kcal < 0) return setErro('Informe o alimento e as kcal.')
              const g = (s: string) => Math.max(0, numero(s) ?? 0)
              mudar((x) => ({
                ...x,
                itens: [
                  ...x.itens,
                  { id: uid(), alimento, quantidade: novo.quantidade.trim(), kcal, p: g(novo.p), c: g(novo.c), g: g(novo.g) },
                ],
              }))
              setNovo(ITEM_VAZIO)
              setErro('')
            }}
          >
            <label className="campo col-2">
              <span>Alimento</span>
              <input maxLength={80} value={novo.alimento} onChange={(e) => setNovo({ ...novo, alimento: e.target.value })} required />
            </label>
            <label className="campo">
              <span>Quantidade</span>
              <input maxLength={40} value={novo.quantidade} onChange={(e) => setNovo({ ...novo, quantidade: e.target.value })} />
            </label>
            {(
              [
                ['kcal', 'kcal'],
                ['p', 'Proteína (g)'],
                ['c', 'Carboidrato (g)'],
                ['g', 'Gordura (g)'],
              ] as const
            ).map(([k, rotulo]) => (
              <label key={k} className="campo">
                <span>{rotulo}</span>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  inputMode="decimal"
                  value={novo[k]}
                  required={k === 'kcal'}
                  onChange={(e) => setNovo({ ...novo, [k]: e.target.value })}
                />
              </label>
            ))}
            <div className="acoes acoes-esquerda col-2">
              <button type="submit" className="botao botao-primario">
                Adicionar
              </button>
              {erro && (
                <span className="erro" role="alert">
                  {erro}
                </span>
              )}
            </div>
          </form>
        </details>
        <ConfirmButton
          className="botao botao-contorno-perigo"
          rotulo="Excluir refeição"
          confirmar="Clique de novo para excluir"
          onConfirm={() => mudarDieta((d) => ({ ...d, refeicoes: d.refeicoes.filter((x) => x.id !== r.id) }))}
        />
      </div>
    </article>
  )
}

export function Dieta({ jogador: j }: { jogador: Jogador }) {
  const { alterar } = useApp()
  const d = j.dieta
  const av = ultimaAvaliacao(j)
  const peso = av?.peso ?? null
  const get = av ? resultadoAvaliacao(av, j).get : null
  const { total, linhas } = analiseMacros(d, peso)
  const [meta, setMeta] = useState(texto(d.meta))
  const [agua, setAgua] = useState(texto(d.agua))
  const pesagem = ordenarSessoes(j.sessoes)
    .filter((s) => s.pesoAntes && s.pesoDepois != null)
    .at(-1)
  const sugestao = sugestaoAgua(peso, pesagem)
  const [novaRef, setNovaRef] = useState({ nome: '', hora: '' })
  const [status, setStatus] = useState('')
  const mudarDieta: Alterar = (fn) => alterar(j.id, (x) => ({ ...x, dieta: fn(x.dieta) }))

  const falta = d.meta ? d.meta - total.kcal : null
  const frase =
    d.meta == null
      ? 'Defina uma meta de energia para acompanhar o total do dia.'
      : falta! > 0
        ? `Faltam ${fmt(falta, 0)} kcal para a meta de ${fmt(d.meta, 0)}.`
        : falta! < 0
          ? `O plano passa ${fmt(-falta!, 0)} kcal da meta de ${fmt(d.meta, 0)}.`
          : `Meta de ${fmt(d.meta, 0)} kcal atingida.`
  const kcalMacros = total.p * 4 + total.c * 4 + total.g * 9

  async function gerarPdf() {
    setStatus('Gerando o PDF...')
    try {
      const { gerarPdfDieta } = await import('../../lib/pdf.ts')
      setStatus(`PDF salvo como ${gerarPdfDieta(j)}.`)
    } catch {
      setStatus('Não foi possível gerar o PDF. Tente de novo.')
    }
  }

  return (
    <>
      <section className="painel dieta-topo">
        <div>
          <h2>Plano alimentar</h2>
          <p className="mute">
            Peso de referência: {peso ? `${fmt(peso)} kg (última avaliação)` : 'sem avaliação registrada'}
          </p>
        </div>
        <label className="campo">
          <span>Dia do microciclo</span>
          <select value={d.dia} onChange={(e) => mudarDieta((x) => ({ ...x, dia: e.target.value as DiaDieta }))}>
            {(Object.keys(NOME_DIA) as DiaDieta[]).map((k) => (
              <option key={k} value={k}>
                {NOME_DIA[k]}
              </option>
            ))}
          </select>
        </label>
        <div className="acoes acoes-esquerda">
          <button type="button" className="botao botao-primario" onClick={gerarPdf}>
            Gerar PDF
          </button>
          <span className="mute" role="status">
            {status}
          </span>
        </div>
      </section>

      <div className="duas-colunas">
        <section className="painel">
          <h2>Energia</h2>
          <p className="resultado-destaque">
            <span className="numero-grande">{fmt(total.kcal, 0)}</span>
            <span className="mute">kcal no dia</span>
          </p>
          <div
            className="barra-meta"
            role="meter"
            aria-label="Total em relação à meta"
            aria-valuemin={0}
            aria-valuemax={d.meta ?? 0}
            aria-valuenow={total.kcal}
          >
            <span
              className={falta != null && falta < 0 ? 'barra-meta-acima' : undefined}
              style={{ width: d.meta ? `${Math.min(100, (total.kcal / d.meta) * 100)}%` : '0%' }}
            />
          </div>
          <p>{frase}</p>
          <form
            className="linha-meta"
            onSubmit={(e) => {
              e.preventDefault()
              const v = numero(meta)
              mudarDieta((x) => ({ ...x, meta: v && v > 0 ? Math.round(v) : null }))
            }}
          >
            <label className="campo">
              <span>Meta (kcal)</span>
              <input type="number" min="0" max="10000" step="1" inputMode="numeric" value={meta} onChange={(e) => setMeta(e.target.value)} />
            </label>
            <button type="submit" className="botao">
              Salvar meta
            </button>
          </form>
          <button
            type="button"
            className="link"
            disabled={get == null}
            onClick={() => {
              const v = Math.round(get!)
              setMeta(String(v))
              mudarDieta((x) => ({ ...x, meta: v }))
            }}
          >
            {get == null ? 'Sem avaliação para calcular o gasto energético total' : `Usar o gasto energético total (${fmt(get, 0)} kcal)`}
          </button>
        </section>

        <section className="painel">
          <h2>Macronutrientes</h2>
          <div className="tabela-rolagem">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Nutriente</th>
                  <th className="num">Total (g)</th>
                  <th className="num">g/kg</th>
                  <th className="num">% das kcal</th>
                  <th>Recomendado</th>
                </tr>
              </thead>
              <tbody>
                {linhas.map((l) => (
                  <tr key={l.nome}>
                    <td>{l.nome}</td>
                    <td className="num">{fmt(l.gramas, 0)}</td>
                    <td className={`num${l.nivel ? ` t-${l.nivel}` : ''}`}>{fmt(l.gkg)}</td>
                    <td className="num">{fmt(l.pct, 0)}%</td>
                    <td>{l.recomendado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="barra-empilhada" aria-hidden="true">
            {kcalMacros > 0 && (
              <>
                <span className="macro-p" style={{ width: `${linhas[0].pct}%` }} />
                <span className="macro-c" style={{ width: `${linhas[1].pct}%` }} />
                <span className="macro-g" style={{ width: `${linhas[2].pct}%` }} />
              </>
            )}
          </div>
          <ul className="legenda">
            <li>
              <span className="legenda-cor macro-p" />
              Proteína
            </li>
            <li>
              <span className="legenda-cor macro-c" />
              Carboidrato
            </li>
            <li>
              <span className="legenda-cor macro-g" />
              Gordura
            </li>
          </ul>
          <p className="aviso-pequeno">Faixa de carboidrato da declaração de consenso da UEFA (2020).</p>
          {j.restricoes && (
            <p className="restricao">
              <strong>Restrição alimentar:</strong> {j.restricoes}
            </p>
          )}
        </section>
      </div>

      <section className="painel">
        <h2>Hidratação</h2>
        <div className="duas-colunas">
          <div>
            <p className="resultado-destaque">
              <span className="numero-grande">{d.agua ? fmt(d.agua / 1000, 1) : '-'}</span>
              <span className="mute">{d.agua ? 'litros de água por dia' : 'meta de água não definida'}</span>
            </p>
            <form
              className="linha-meta"
              onSubmit={(e) => {
                e.preventDefault()
                const v = numero(agua)
                mudarDieta((x) => ({ ...x, agua: v && v > 0 ? Math.round(v) : null }))
              }}
            >
              <label className="campo">
                <span>Meta de água (ml)</span>
                <input
                  type="number"
                  min="0"
                  max="15000"
                  step="50"
                  inputMode="numeric"
                  value={agua}
                  onChange={(e) => setAgua(e.target.value)}
                />
              </label>
              <button type="submit" className="botao">
                Salvar meta de água
              </button>
            </form>
            <button
              type="button"
              className="link"
              disabled={!sugestao}
              onClick={() => {
                setAgua(String(sugestao!.total))
                mudarDieta((x) => ({ ...x, agua: sugestao!.total }))
              }}
            >
              {sugestao ? `Usar a sugestão (${fmt(sugestao.total, 0)} ml)` : 'Sem avaliação para calcular a sugestão'}
            </button>
          </div>
          <dl className="resumo">
            <dt>Base ({ML_POR_KG} ml por kg)</dt>
            <dd className="num">{sugestao ? `${fmt(sugestao.base, 0)} ml` : '-'}</dd>
            <dt>Reposição da última pesagem</dt>
            <dd className="num">
              {!sugestao ? '-' : pesagem ? `${fmt(sugestao.reposicao, 0)} ml` : 'sem pesagem'}
            </dd>
            <dt>Sugestão do dia</dt>
            <dd className="num">{sugestao ? `${fmt(sugestao.total, 0)} ml` : '-'}</dd>
          </dl>
        </div>
        <p className="aviso-pequeno">
          A reposição usa 150% do peso perdido na última sessão com pesagem
          {pesagem ? ` (${dataBR(pesagem.data)}, ${pesagem.micro})` : ''}, ou 1,5 litro por kg. A base de {ML_POR_KG}{' '}
          ml por kg é uma estimativa geral; o profissional ajusta conforme clima, suor e urina.
        </p>
      </section>

      <section className="painel">
        <h2>Refeições</h2>
        <div className="refeicoes">
          {ordenarRefeicoes(d.refeicoes).map((r) => (
            <BlocoRefeicao key={r.id} r={r} mudarDieta={mudarDieta} />
          ))}
          {d.refeicoes.length === 0 && <p className="mute">Nenhuma refeição cadastrada.</p>}
        </div>
        <form
          className="nova-refeicao"
          onSubmit={(e) => {
            e.preventDefault()
            const nome = novaRef.nome.trim()
            if (!nome || !novaRef.hora) return
            mudarDieta((x) => ({ ...x, refeicoes: [...x.refeicoes, { id: uid(), nome, hora: novaRef.hora, itens: [] }] }))
            setNovaRef({ nome: '', hora: '' })
          }}
        >
          <h3>Nova refeição</h3>
          <label className="campo">
            <span>Nome</span>
            <input maxLength={60} value={novaRef.nome} onChange={(e) => setNovaRef({ ...novaRef, nome: e.target.value })} required />
          </label>
          <label className="campo">
            <span>Horário</span>
            <input type="time" value={novaRef.hora} onChange={(e) => setNovaRef({ ...novaRef, hora: e.target.value })} required />
          </label>
          <button type="submit" className="botao">
            Adicionar refeição
          </button>
        </form>
      </section>

      <section className="painel">
        <label className="campo">
          <span className="titulo-campo">Orientações ao jogador</span>
          <textarea
            rows={4}
            value={d.orientacoes}
            placeholder="Hidratação, horários, substituições"
            onChange={(e) => {
              const orientacoes = e.target.value
              mudarDieta((x) => ({ ...x, orientacoes }))
            }}
          />
        </label>
        <p className="mute pequeno">Salvo automaticamente enquanto você digita.</p>
      </section>
    </>
  )
}
