import { useState } from 'react'
import type { BemEstar, Jogador, Micro, Sessao } from '../../types'
import { useApp } from '../../store/AppContext.tsx'
import {
  bemEstarTotal,
  cargaSessao,
  faixaBemEstar,
  faixaRazao,
  ordenarSessoes,
  perdaPeso,
  statusJogador,
} from '../../lib/calculos.ts'
import { MICROS, dataBR, fmt, hojeISO, numero, uid } from '../../lib/format.ts'
import { Placar } from '../../components/Placar.tsx'

const ITENS_BE: { chave: keyof BemEstar; nome: string }[] = [
  { chave: 'fadiga', nome: 'Fadiga' },
  { chave: 'sono', nome: 'Sono' },
  { chave: 'dor', nome: 'Dor muscular' },
  { chave: 'estresse', nome: 'Estresse' },
  { chave: 'humor', nome: 'Humor' },
]

const GPS = [
  ['distancia', 'Distância (km)', '0.1'],
  ['altaVelocidade', 'Alta velocidade (m)', '1'],
  ['sprint', 'Sprint (m)', '1'],
  ['aceleracoes', 'Acelerações', '1'],
  ['desaceleracoes', 'Desacelerações', '1'],
  ['cmj', 'Salto CMJ (cm)', '0.1'],
] as const

type CampoNum = (typeof GPS)[number][0] | 'pesoAntes' | 'pesoDepois'

const VAZIO = {
  data: hojeISO(),
  micro: 'MD-4' as Micro,
  minutos: '',
  pse: '',
  distancia: '',
  altaVelocidade: '',
  sprint: '',
  aceleracoes: '',
  desaceleracoes: '',
  cmj: '',
  pesoAntes: '',
  pesoDepois: '',
  bemEstar: { fadiga: 4, sono: 4, dor: 4, estresse: 4, humor: 4 } as BemEstar,
  obs: '',
}

export function Desempenho({ jogador: j }: { jogador: Jogador }) {
  const { alterar } = useApp()
  const [f, setF] = useState(VAZIO)
  const [aviso, setAviso] = useState('')
  const mudar = <K extends keyof typeof VAZIO>(k: K, v: (typeof VAZIO)[K]) => {
    setF((x) => ({ ...x, [k]: v }))
    setAviso('')
  }
  const pesoAntes = numero(f.pesoAntes)
  const pesoDepois = numero(f.pesoDepois)
  const ganhoPeso = pesoAntes != null && pesoDepois != null && pesoAntes > 0 && pesoDepois > pesoAntes

  const st = statusJogador(j)
  const ordenadas = ordenarSessoes(j.sessoes)
  const ultimas = ordenadas.slice(-12)
  const maxCarga = Math.max(...ultimas.map(cargaSessao), 1)
  const ultimoJogo = ordenadas.filter((s) => s.micro === 'MD').at(-1)
  const razao = faixaRazao(st.razao)

  return (
    <>
      <Placar
        celulas={[
          {
            rotulo: 'Carga em 7 dias',
            valor: st.ultima ? fmt(st.aguda, 0) : '-',
            detalhe: st.ultima ? `UA, crônica de ${fmt(st.cronica, 0)} UA` : 'sem sessões',
          },
          {
            rotulo: 'Razão aguda:crônica',
            valor: fmt(st.razao, 2),
            detalhe: razao.texto,
            nivel: razao.nivel === 'sem' ? undefined : razao.nivel,
          },
          {
            rotulo: 'Último jogo',
            valor: ultimoJogo?.distancia != null ? `${fmt(ultimoJogo.distancia)} km` : '-',
            detalhe: ultimoJogo
              ? `${fmt(ultimoJogo.altaVelocidade, 0)} m em alta velocidade e ${fmt(ultimoJogo.sprint, 0)} m em sprint`
              : 'nenhum jogo registrado',
          },
          {
            rotulo: 'Bem-estar',
            valor: st.bemEstar == null ? '-' : `${st.bemEstar} de 25`,
            detalhe:
              st.perda == null ? 'sem pesagem na última sessão' : `perda de peso de ${fmt(st.perda)}% na última sessão`,
            nivel: st.bemEstar == null ? undefined : faixaBemEstar(st.bemEstar).nivel,
          },
        ]}
      />

      <div className="duas-colunas">
        <section className="painel">
          <h2>Carga das últimas 12 sessões</h2>
          {ultimas.length === 0 ? (
            <p className="mute">Nenhuma sessão registrada.</p>
          ) : (
            <>
              <div className="grafico" role="img" aria-label={`Carga das últimas sessões, maior valor ${fmt(maxCarga, 0)} UA`}>
                {ultimas.map((s) => (
                  <div className="grafico-col" key={s.id} title={`${dataBR(s.data)}: ${fmt(cargaSessao(s), 0)} UA`}>
                    <span className="grafico-valor">{fmt(cargaSessao(s), 0)}</span>
                    <span className="grafico-area">
                      <span
                        className={`grafico-barra ${s.micro === 'MD' ? 'barra-jogo' : 'barra-treino'}`}
                        style={{ height: `${(cargaSessao(s) / maxCarga) * 100}%` }}
                      />
                    </span>
                    <span className="grafico-rotulo">{s.micro}</span>
                  </div>
                ))}
              </div>
              <ul className="legenda">
                <li>
                  <span className="legenda-cor barra-treino" />
                  Treino
                </li>
                <li>
                  <span className="legenda-cor barra-jogo" />
                  Jogo
                </li>
              </ul>
            </>
          )}
        </section>

        <section className="painel">
          <h2>Bem-estar das últimas 12 sessões</h2>
          {ultimas.length === 0 ? (
            <p className="mute">Nenhuma sessão registrada.</p>
          ) : (
            <>
              <div className="grafico" role="img" aria-label="Bem-estar das últimas sessões, escala de 5 a 25">
                {ultimas.map((s) => {
                  const t = bemEstarTotal(s.bemEstar)
                  return (
                    <div className="grafico-col" key={s.id} title={`${dataBR(s.data)}: ${t} de 25`}>
                      <span className="grafico-valor">{t}</span>
                      <span className="grafico-area">
                        <span className={`grafico-barra fundo-${faixaBemEstar(t).nivel}`} style={{ height: `${(t / 25) * 100}%` }} />
                      </span>
                      <span className="grafico-rotulo">{s.micro}</span>
                    </div>
                  )
                })}
              </div>
              <ul className="legenda">
                <li>
                  <span className="legenda-cor fundo-ok" />
                  Bom (19 ou mais)
                </li>
                <li>
                  <span className="legenda-cor fundo-atencao" />
                  Atenção (14 a 18)
                </li>
                <li>
                  <span className="legenda-cor fundo-risco" />
                  Risco (menos de 14)
                </li>
              </ul>
            </>
          )}
        </section>
      </div>

      <form
        className="painel"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const minutos = numero(f.minutos)
          const pse = numero(f.pse)
          if (!f.data || minutos == null) return setAviso('Informe a data e os minutos da sessão.')
          if (f.data > hojeISO()) return setAviso('A data da sessão não pode ser no futuro.')
          if (minutos < 1 || minutos > 300) return setAviso('Os minutos devem ficar entre 1 e 300.')
          if (pse == null) return setAviso('Informe a PSE da sessão.')
          if (pse < 0 || pse > 10) return setAviso('A PSE deve ficar entre 0 e 10.')
          const opcional = (k: CampoNum) => {
            const v = numero(f[k])
            return v != null && v >= 0 ? v : undefined
          }
          const sessao: Sessao = {
            id: uid(),
            data: f.data,
            micro: f.micro,
            minutos,
            pse,
            distancia: opcional('distancia'),
            altaVelocidade: opcional('altaVelocidade'),
            sprint: opcional('sprint'),
            aceleracoes: opcional('aceleracoes'),
            desaceleracoes: opcional('desaceleracoes'),
            cmj: opcional('cmj'),
            pesoAntes: opcional('pesoAntes'),
            pesoDepois: opcional('pesoDepois'),
            bemEstar: f.bemEstar,
            obs: f.obs.trim(),
          }
          alterar(j.id, (x) => ({ ...x, sessoes: [...x.sessoes, sessao] }))
          setF({ ...VAZIO, data: f.data })
          setAviso('Sessão registrada.')
        }}
      >
        <h2>Registrar sessão ou jogo</h2>
        <div className="grade-form grade-4">
          <label className="campo">
            <span>Data</span>
            <input type="date" value={f.data} max={hojeISO()} onChange={(e) => mudar('data', e.target.value)} required />
          </label>
          <label className="campo">
            <span>Dia do microciclo</span>
            <select value={f.micro} onChange={(e) => mudar('micro', e.target.value as Micro)}>
              {MICROS.map((m) => (
                <option key={m} value={m}>
                  {m === 'MD' ? 'MD (jogo)' : m}
                </option>
              ))}
            </select>
          </label>
          <label className="campo">
            <span>Minutos</span>
            <input type="number" min="1" max="300" inputMode="numeric" value={f.minutos} onChange={(e) => mudar('minutos', e.target.value)} required />
          </label>
          <label className="campo">
            <span>PSE (0 a 10)</span>
            <input type="number" min="0" max="10" step="0.5" inputMode="decimal" value={f.pse} onChange={(e) => mudar('pse', e.target.value)} required />
          </label>
        </div>

        <fieldset className="grupo">
          <legend>GPS (opcional)</legend>
          <div className="grade-form grade-3">
            {GPS.map(([k, rotulo, passo]) => (
              <label key={k} className="campo">
                <span>{rotulo}</span>
                <input type="number" min="0" step={passo} inputMode="decimal" value={f[k]} onChange={(e) => mudar(k, e.target.value)} />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="grupo">
          <legend>Peso na sessão</legend>
          <div className="grade-form">
            <label className="campo">
              <span>Peso antes (kg)</span>
              <input type="number" min="0" step="0.1" inputMode="decimal" value={f.pesoAntes} onChange={(e) => mudar('pesoAntes', e.target.value)} />
            </label>
            <label className="campo">
              <span>Peso depois (kg)</span>
              <input type="number" min="0" step="0.1" inputMode="decimal" value={f.pesoDepois} onChange={(e) => mudar('pesoDepois', e.target.value)} />
            </label>
          </div>
          {ganhoPeso && (
            <p className="aviso-pequeno" role="status">
              O peso depois está maior que o peso antes: houve ganho de peso na sessão.
            </p>
          )}
        </fieldset>

        <fieldset className="grupo">
          <legend>Bem-estar (1 pior, 5 melhor)</legend>
          <div className="grade-form grade-5">
            {ITENS_BE.map(({ chave, nome }) => (
              <label key={chave} className="campo">
                <span>{nome}</span>
                <select
                  value={f.bemEstar[chave]}
                  onChange={(e) => mudar('bemEstar', { ...f.bemEstar, [chave]: Number(e.target.value) })}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <p className="mute pequeno">Total: {bemEstarTotal(f.bemEstar)} de 25</p>
        </fieldset>

        <label className="campo">
          <span>Observações</span>
          <textarea rows={2} maxLength={500} value={f.obs} onChange={(e) => mudar('obs', e.target.value)} />
        </label>

        <div className="acoes acoes-esquerda">
          <button type="submit" className="botao botao-primario">
            Registrar
          </button>
          <span className="mute" role="status">
            {aviso}
          </span>
        </div>
      </form>

      <section className="painel">
        <h2>Sessões registradas</h2>
        {ordenadas.length === 0 ? (
          <p className="mute">Nenhuma sessão registrada.</p>
        ) : (
          <div className="tabela-rolagem">
            <table className="tabela tabela-compacta">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Dia</th>
                  <th className="num">Min</th>
                  <th className="num">PSE</th>
                  <th className="num">Carga (UA)</th>
                  <th className="num">Dist. (km)</th>
                  <th className="num">AV (m)</th>
                  <th className="num">Sprint (m)</th>
                  <th className="num">Acel.</th>
                  <th className="num">Desac.</th>
                  <th className="num">CMJ (cm)</th>
                  <th className="num">Peso antes</th>
                  <th className="num">Peso depois</th>
                  <th className="num">Perda</th>
                  <th className="num">Bem-estar</th>
                  <th>Obs.</th>
                  <th>
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...ordenadas].reverse().map((s) => {
                  const be = bemEstarTotal(s.bemEstar)
                  const perda = perdaPeso(s)
                  return (
                    <tr key={s.id}>
                      <td>{dataBR(s.data)}</td>
                      <td>{s.micro}</td>
                      <td className="num">{s.minutos}</td>
                      <td className="num">{fmt(s.pse, s.pse % 1 ? 1 : 0)}</td>
                      <td className="num">{fmt(cargaSessao(s), 0)}</td>
                      <td className="num">{fmt(s.distancia)}</td>
                      <td className="num">{fmt(s.altaVelocidade, 0)}</td>
                      <td className="num">{fmt(s.sprint, 0)}</td>
                      <td className="num">{fmt(s.aceleracoes, 0)}</td>
                      <td className="num">{fmt(s.desaceleracoes, 0)}</td>
                      <td className="num">{fmt(s.cmj)}</td>
                      <td className="num">{fmt(s.pesoAntes)}</td>
                      <td className="num">{fmt(s.pesoDepois)}</td>
                      <td className={`num${perda != null && perda > 2 ? ' t-atencao' : ''}`}>
                        {perda == null ? '-' : `${fmt(perda)}%`}
                      </td>
                      <td className={`num t-${faixaBemEstar(be).nivel}`}>{be}</td>
                      <td className="obs">{s.obs || '-'}</td>
                      <td>
                        <button
                          type="button"
                          className="botao botao-pequeno"
                          onClick={() => alterar(j.id, (x) => ({ ...x, sessoes: x.sessoes.filter((y) => y.id !== s.id) }))}
                        >
                          Excluir
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
