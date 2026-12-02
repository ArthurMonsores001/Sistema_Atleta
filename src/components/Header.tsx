import type { Perfil } from '../types'
import { useApp } from '../store/AppContext.tsx'
import { ConfirmButton } from './ConfirmButton.tsx'

export function Header({ onPedirPsicologo }: { onPedirPsicologo: () => void }) {
  const { estado, dispatch } = useApp()

  return (
    <header className="topo">
      <div className="marca">
        <span className="marca-nome">
          <img className="marca-logo" src="/raia.svg" alt="" />
          Raia
        </span>
        <span className="marca-sub">Saúde e desempenho do elenco</span>
      </div>
      <div className="topo-acoes">
        <label className="topo-perfil">
          <span>Entrar como</span>
          <select
            value={estado.perfil}
            onChange={(e) => {
              const perfil = e.target.value as Perfil
              if (perfil === 'psicologo') onPedirPsicologo()
              else dispatch({ tipo: 'perfil', perfil })
            }}
          >
            <option value="nutricionista">Nutricionista</option>
            <option value="preparador">Preparador físico</option>
            <option value="psicologo">Psicólogo</option>
          </select>
        </label>
        <ConfirmButton
          className="botao botao-topo"
          rotulo="Restaurar exemplo"
          confirmar="Clique de novo para restaurar"
          onConfirm={() => dispatch({ tipo: 'restaurar' })}
        />
      </div>
    </header>
  )
}
