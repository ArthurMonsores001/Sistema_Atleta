import { useEffect, useRef, useState } from 'react'
import { useApp } from '../store/AppContext.tsx'

const PIN_DEMO = '2468'

export function PinDialog({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  const { dispatch } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  const [pin, setPin] = useState('')
  const [erro, setErro] = useState('')

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (aberto && !d.open) d.showModal()
    if (!aberto && d.open) d.close()
  }, [aberto])

  function fechar() {
    setPin('')
    setErro('')
    onFechar()
  }

  return (
    <dialog ref={ref} className="dialogo" aria-labelledby="pin-titulo" onClose={fechar}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (pin !== PIN_DEMO) return setErro('PIN incorreto. Confira e tente de novo.')
          dispatch({ tipo: 'perfil', perfil: 'psicologo' })
          fechar()
        }}
      >
        <h2 id="pin-titulo">Entrar como psicólogo</h2>
        <p>As notas psicológicas são restritas. Digite o PIN para continuar.</p>
        <p className="dica">
          PIN de demonstração: <strong>{PIN_DEMO}</strong>
        </p>
        <label className="campo">
          <span>PIN</span>
          <input
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={8}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value)
              setErro('')
            }}
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? 'pin-erro' : undefined}
            autoFocus
          />
        </label>
        {erro && (
          <p id="pin-erro" className="erro" role="alert">
            {erro}
          </p>
        )}
        <div className="acoes">
          <button type="button" className="botao" onClick={fechar}>
            Cancelar
          </button>
          <button type="submit" className="botao botao-primario">
            Entrar
          </button>
        </div>
      </form>
    </dialog>
  )
}
