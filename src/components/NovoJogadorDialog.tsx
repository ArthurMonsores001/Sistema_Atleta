import { useEffect, useRef, useState } from 'react'
import type { Categoria, Pe, Posicao, Sexo } from '../types'
import { useApp } from '../store/AppContext.tsx'
import { criarJogador } from '../data/seed.ts'
import { CATEGORIAS, PES, POSICOES } from '../lib/format.ts'

interface Props {
  aberto: boolean
  onFechar: () => void
  onCriado: (id: string) => void
}

const VAZIO = {
  nome: '',
  sexo: 'M' as Sexo,
  nascimento: '',
  posicao: 'Meia' as Posicao,
  categoria: 'Sub-20' as Categoria,
  camisa: '',
  pe: 'Direito' as Pe,
  objetivo: '',
}

export function NovoJogadorDialog({ aberto, onFechar, onCriado }: Props) {
  const { dispatch } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  const [f, setF] = useState(VAZIO)
  const [erro, setErro] = useState('')
  const mudar = <K extends keyof typeof VAZIO>(k: K, v: (typeof VAZIO)[K]) => setF((x) => ({ ...x, [k]: v }))

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (aberto && !d.open) d.showModal()
    if (!aberto && d.open) d.close()
  }, [aberto])

  function fechar() {
    setF(VAZIO)
    setErro('')
    onFechar()
  }

  return (
    <dialog ref={ref} className="dialogo dialogo-largo" aria-labelledby="novo-titulo" onClose={fechar}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const nome = f.nome.trim()
          if (!nome || !f.nascimento) return setErro('Preencha pelo menos o nome e a data de nascimento.')
          const jogador = criarJogador({ ...f, nome, camisa: f.camisa.trim(), objetivo: f.objetivo.trim() })
          dispatch({ tipo: 'adicionar', jogador })
          fechar()
          onCriado(jogador.id)
        }}
      >
        <h2 id="novo-titulo">Cadastrar jogador</h2>
        <div className="grade-form">
          <label className="campo col-2">
            <span>Nome</span>
            <input value={f.nome} onChange={(e) => mudar('nome', e.target.value)} required autoFocus />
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
        </div>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <div className="acoes">
          <button type="button" className="botao" onClick={fechar}>
            Cancelar
          </button>
          <button type="submit" className="botao botao-primario">
            Cadastrar
          </button>
        </div>
      </form>
    </dialog>
  )
}
