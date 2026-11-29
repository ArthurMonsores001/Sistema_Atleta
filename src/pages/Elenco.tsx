import { useApp } from '../store/AppContext.tsx'
import { faixaBemEstar, faixaRazao, resultadoAvaliacao, statusJogador, ultimaAvaliacao } from '../lib/calculos.ts'
import { ABREV, POSICOES, fmt, ordenarElenco } from '../lib/format.ts'
import { Placar } from '../components/Placar.tsx'
import { StatusPip } from '../components/StatusPip.tsx'

const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)

export function Elenco({ onAbrir }: { onAbrir: (id: string) => void }) {
  const { estado } = useApp()
  const linhas = ordenarElenco(estado.jogadores).map((j) => {
    const av = ultimaAvaliacao(j)
    return { j, st: statusJogador(j), gordura: av ? resultadoAvaliacao(av, j).gordura : null }
  })
  const gorduras = linhas.flatMap((l) => (l.gordura == null ? [] : [l.gordura]))
  const comSessoes = linhas.filter((l) => l.st.nivel !== 'sem')
  const riscos = linhas.filter((l) => l.st.nivel === 'risco').length
  const atencoes = linhas.filter((l) => l.st.nivel === 'atencao').length
  const alertas = linhas
    .filter((l) => l.st.nivel === 'risco' || l.st.nivel === 'atencao')
    .sort((a, b) => (a.st.nivel === b.st.nivel ? 0 : a.st.nivel === 'risco' ? -1 : 1))
  const porPosicao = POSICOES.flatMap((p) => {
    const m = media(linhas.filter((l) => l.j.posicao === p && l.gordura != null).map((l) => l.gordura!))
    return m == null ? [] : [{ posicao: p, media: m }]
  })
  const escala = Math.max(20, ...porPosicao.map((p) => p.media))

  return (
    <>
      <div className="pagina-topo">
        <h1>Visão do elenco</h1>
        <p className="mute">
          Resumo da última avaliação e da última sessão de cada jogador, com os alertas de carga, bem-estar e hidratação.
        </p>
      </div>

      <Placar
        celulas={[
          { rotulo: 'Jogadores avaliados', valor: String(gorduras.length), detalhe: `de ${linhas.length} no elenco` },
          {
            rotulo: 'Gordura média',
            valor: gorduras.length ? `${fmt(media(gorduras))}%` : '-',
            detalhe: 'última avaliação de cada um',
          },
          {
            rotulo: 'Carga média em 7 dias',
            valor: comSessoes.length ? fmt(media(comSessoes.map((l) => l.st.aguda)), 0) : '-',
            detalhe: 'UA, entre quem tem sessões',
          },
          {
            rotulo: 'Alertas',
            valor: String(riscos + atencoes),
            detalhe: `${riscos} em risco, ${atencoes} em atenção`,
            nivel: riscos ? 'risco' : atencoes ? 'atencao' : 'ok',
          },
        ]}
      />

      <div className="duas-colunas">
        <section className="painel">
          <h2>Precisam de atenção</h2>
          {alertas.length === 0 ? (
            <p className="mute">Nenhum alerta na última sessão.</p>
          ) : (
            <ul className="lista-alertas">
              {alertas.map(({ j, st }) => (
                <li key={j.id}>
                  <StatusPip nivel={st.nivel} />
                  <div>
                    <button type="button" className="link" onClick={() => onAbrir(j.id)}>
                      {j.nome}
                    </button>
                    <p className="mute">{st.motivos.join('; ')}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="painel">
          <h2>Gordura média por posição</h2>
          {porPosicao.length === 0 ? (
            <p className="mute">Nenhuma avaliação registrada.</p>
          ) : (
            <ul className="barras-h">
              {porPosicao.map((p) => (
                <li key={p.posicao}>
                  <span>{p.posicao}</span>
                  <span className="barra-h-trilho">
                    <span className="barra-h" style={{ width: `${(p.media / escala) * 100}%` }} />
                  </span>
                  <span className="num">{fmt(p.media)}%</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="painel">
        <h2>Painel por jogador</h2>
        <div className="tabela-rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th>Status</th>
                <th>Jogador</th>
                <th>Posição</th>
                <th className="num">% gordura</th>
                <th className="num">Carga 7 dias (UA)</th>
                <th className="num">Razão aguda:crônica</th>
                <th className="num">Bem-estar</th>
                <th className="num">Perda de peso</th>
              </tr>
            </thead>
            <tbody>
              {linhas.map(({ j, st, gordura }) => (
                <tr key={j.id}>
                  <td>
                    <StatusPip nivel={st.nivel} comTexto />
                  </td>
                  <td>
                    <button type="button" className="link" onClick={() => onAbrir(j.id)}>
                      {j.nome}
                    </button>
                  </td>
                  <td>{ABREV[j.posicao]}</td>
                  <td className="num">{gordura == null ? '-' : `${fmt(gordura)}%`}</td>
                  <td className="num">{st.ultima ? fmt(st.aguda, 0) : '-'}</td>
                  <td className={`num t-${faixaRazao(st.razao).nivel}`}>{fmt(st.razao, 2)}</td>
                  <td className={`num t-${faixaBemEstar(st.bemEstar).nivel}`}>
                    {st.bemEstar == null ? '-' : `${st.bemEstar} de 25`}
                  </td>
                  <td className={`num${st.perda != null && st.perda > 2 ? ' t-atencao' : ''}`}>
                    {st.perda == null ? '-' : `${fmt(st.perda)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
