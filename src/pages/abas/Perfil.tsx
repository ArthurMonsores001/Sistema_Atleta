import { useState } from 'react'
import type { Categoria, Jogador, Pe, Posicao, Sexo } from '../../types'
import { useApp } from '../../store/AppContext.tsx'
import { resultadoAvaliacao, statusJogador, ultimaAvaliacao } from '../../lib/calculos.ts'
import { CATEGORIAS, PES, POSICOES, dataBR, fmt } from '../../lib/format.ts'
import { StatusPip } from '../../components/StatusPip.tsx'
import { ConfirmButton } from '../../components/ConfirmButton.tsx'

function formDe(j: Jogador) {
  return {
    nome: j.nome,
    sexo: j.sexo,
    nascimento: j.nascimento,
    posicao: j.posicao,
    categoria: j.categoria,
    camisa: j.camisa,
    pe: j.pe,
    objetivo: j.objetivo,
    tags: j.tags.join(', '),
    restricoes: j.restricoes,
    historicoClinico: j.historicoClinico,
  }
}

export function Perfil({ jogador: j, onExcluido }: { jogador: Jogador; onExcluido: () => void }) {
  const { alterar, dispatch } = useApp()
  const [f, setF] = useState(() => formDe(j))
  const [aviso, setAviso] = useState('')
  const mudar = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => {
    setF((x) => ({ ...x, [k]: v }))
    setAviso('')
  }
  const st = statusJogador(j)
  const av = ultimaAvaliacao(j)
  const res = av ? resultadoAvaliacao(av, j) : null
  const jogos = j.sessoes.filter((s) => s.micro === 'MD').length

  return (
    <div className="duas-colunas largura-form">
      <form
        className="painel"
        onSubmit={(e) => {
          e.preventDefault()
          const nome = f.nome.trim()
          if (!nome) return setAviso('O nome não pode ficar vazio.')
          alterar(j.id, (x) => ({
            ...x,
            ...f,
            nome,
            tags: f.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean),
          }))
          setAviso('Alterações salvas.')
        }}
      >
        <h2>Dados do jogador</h2>
        <div className="grade-form">
          <label className="campo col-2">
            <span>Nome</span>
            <input value={f.nome} onChange={(e) => mudar('nome', e.target.value)} required />
          </label>
          <label className="campo">
            <span>Sexo</span>
            <select value={f.sexo} onChange={(e) => mudar('sexo', e.target.value as Sexo)}>
              <option value="M">Masculino</option>
              <option value="F">Feminino</option>
            </select>
          </label>
          <label className="campo">
            <span>Nascimento</span>
            <input type="date" value={f.nascimento} onChange={(e) => mudar('nascimento', e.target.value)} required />
          </label>
          <label className="campo">
            <span>Posição</span>
            <select value={f.posicao} onChange={(e) => mudar('posicao', e.target.value as Posicao)}>
              {POSICOES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="campo">
            <span>Categoria</span>
            <select value={f.categoria} onChange={(e) => mudar('categoria', e.target.value as Categoria)}>
              {CATEGORIAS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="campo">
            <span>Camisa</span>
            <input inputMode="numeric" maxLength={3} value={f.camisa} onChange={(e) => mudar('camisa', e.target.value)} />
          </label>
          <label className="campo">
            <span>Pé dominante</span>
            <select value={f.pe} onChange={(e) => mudar('pe', e.target.value as Pe)}>
              {PES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="campo col-2">
            <span>Objetivo</span>
            <input value={f.objetivo} onChange={(e) => mudar('objetivo', e.target.value)} />
          </label>
          <label className="campo col-2">
            <span>Tags (separadas por vírgula)</span>
            <input value={f.tags} onChange={(e) => mudar('tags', e.target.value)} />
          </label>
          <label className="campo col-2">
            <span>Restrições alimentares</span>
            <textarea rows={2} value={f.restricoes} onChange={(e) => mudar('restricoes', e.target.value)} />
          </label>
          <label className="campo col-2">
            <span>Histórico de lesões</span>
            <textarea
              rows={3}
              value={f.historicoClinico}
              onChange={(e) => mudar('historicoClinico', e.target.value)}
            />
          </label>
        </div>
        <div className="acoes acoes-esquerda">
          <button type="submit" className="botao botao-primario">
            Salvar alterações
          </button>
          <span className="mute" role="status">
            {aviso}
          </span>
        </div>
      </form>

      <section className="painel">
        <h2>Situação atual</h2>
        <p className="situacao">
          <StatusPip nivel={st.nivel} comTexto />
        </p>
        {st.nivel !== 'ok' && <p className="mute">{st.motivos.join('; ')}</p>}
        {j.tags.length > 0 && (
          <ul className="tags">
            {j.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
        <dl className="resumo">
          <dt>Última avaliação</dt>
          <dd>{av ? dataBR(av.data) : 'Nenhuma'}</dd>
          <dt>Peso</dt>
          <dd className="num">{av ? `${fmt(av.peso)} kg` : '-'}</dd>
          <dt>% de gordura</dt>
          <dd className="num">{res?.gordura == null ? '-' : `${fmt(res.gordura)}%`}</dd>
          <dt>Massa magra</dt>
          <dd className="num">{res?.massaMagra == null ? '-' : `${fmt(res.massaMagra)} kg`}</dd>
          <dt>Gasto energético total</dt>
          <dd className="num">{res?.get == null ? '-' : `${fmt(res.get, 0)} kcal`}</dd>
          <dt>Sessões registradas</dt>
          <dd className="num">{j.sessoes.length}</dd>
          <dt>Jogos registrados</dt>
          <dd className="num">{jogos}</dd>
        </dl>
        <div className="acoes acoes-esquerda">
          <ConfirmButton
            className="botao botao-contorno-perigo"
            rotulo="Excluir jogador"
            confirmar="Clique de novo para excluir"
            onConfirm={() => {
              dispatch({ tipo: 'excluir', id: j.id })
              onExcluido()
            }}
          />
        </div>
      </section>
    </div>
  )
}
