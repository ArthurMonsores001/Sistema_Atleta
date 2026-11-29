import { useEffect, useState } from 'react'

interface Props {
  rotulo: string
  confirmar: string
  onConfirm: () => void
  className?: string
}

export function ConfirmButton({ rotulo, confirmar, onConfirm, className = 'botao' }: Props) {
  const [pendente, setPendente] = useState(false)

  useEffect(() => {
    if (!pendente) return
    const t = setTimeout(() => setPendente(false), 4000)
    return () => clearTimeout(t)
  }, [pendente])

  return (
    <button
      type="button"
      className={`${className}${pendente ? ' botao-perigo' : ''}`}
      aria-live="polite"
      onClick={() => {
        if (!pendente) return setPendente(true)
        setPendente(false)
        onConfirm()
      }}
    >
      {pendente ? confirmar : rotulo}
    </button>
  )
}
