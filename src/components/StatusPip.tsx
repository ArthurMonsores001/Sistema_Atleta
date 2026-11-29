import type { Nivel } from '../types'
import { TEXTO_STATUS } from '../lib/format.ts'

export function StatusPip({ nivel, comTexto = false }: { nivel: Nivel; comTexto?: boolean }) {
  return (
    <span className="status" title={TEXTO_STATUS[nivel]}>
      <span className={`pip pip-${nivel}`} aria-hidden="true" />
      <span className={comTexto ? undefined : 'sr-only'}>{TEXTO_STATUS[nivel]}</span>
    </span>
  )
}
