import type {
  Categoria,
  Densidade,
  DiaDieta,
  EquacaoTMB,
  Jogador,
  Micro,
  Nivel,
  Pe,
  Posicao,
  Protocolo,
  Refeicao,
  TipoConsulta,
} from '../types'

export const POSICOES: Posicao[] = ['Goleiro', 'Zagueiro', 'Lateral', 'Volante', 'Meia', 'Ponta', 'Atacante']
export const CATEGORIAS: Categoria[] = ['Sub-15', 'Sub-17', 'Sub-20', 'Profissional']
export const MICROS: Micro[] = ['MD-4', 'MD-3', 'MD-2', 'MD-1', 'MD', 'MD+1', 'MD+2']
export const PES: Pe[] = ['Direito', 'Esquerdo', 'Ambidestro']
export const TIPOS_CONSULTA: TipoConsulta[] = [
  'Acolhimento',
  'Acompanhamento',
  'Pré-jogo',
  'Pós-jogo',
  'Pós-lesão',
  'Transição de categoria',
]

export const ABREV: Record<Posicao, string> = {
  Goleiro: 'GOL',
  Zagueiro: 'ZAG',
  Lateral: 'LAT',
  Volante: 'VOL',
  Meia: 'MEI',
  Ponta: 'PON',
  Atacante: 'ATA',
}

export const NOME_PROTOCOLO: Record<Protocolo, string> = {
  faulkner: 'Faulkner (4 dobras)',
  pollock3: 'Pollock 3 dobras',
  pollock7: 'Pollock 7 dobras',
}

export const NOME_DENSIDADE: Record<Densidade, string> = { siri: 'Siri', brozek: 'Brozek' }

export const NOME_TMB: Record<EquacaoTMB, string> = {
  cunningham: 'Cunningham',
  mifflin: 'Mifflin-St Jeor',
  hb: 'Harris-Benedict',
}

export const NOME_DIA: Record<DiaDieta, string> = {
  jogo: 'Jogo (MD-1, MD ou MD+1)',
  treino: 'Treino (demais dias)',
}

export const FATORES = [
  { valor: 1.2, nome: '1,2 (sedentário)' },
  { valor: 1.375, nome: '1,375 (leve)' },
  { valor: 1.55, nome: '1,55 (moderado)' },
  { valor: 1.725, nome: '1,725 (intenso)' },
  { valor: 1.9, nome: '1,9 (muito intenso)' },
]

export const TEXTO_STATUS: Record<Nivel, string> = {
  ok: 'Liberado',
  atencao: 'Atenção',
  risco: 'Risco',
  sem: 'Sem dados',
}

export function fmt(n: number | null | undefined, casas = 1): string {
  if (n == null || !Number.isFinite(n)) return '-'
  return n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })
}

export function dataBR(iso: string): string {
  const [a, m, d] = iso.split('-')
  return `${d}/${m}/${a}`
}

function isoLocal(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function hojeISO(): string {
  return isoLocal(new Date())
}

export function diasAtras(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return isoLocal(d)
}

export function semAcento(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '')
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export function numero(s: string): number | undefined {
  if (s.trim() === '') return undefined
  const n = Number(s.replace(',', '.'))
  return Number.isFinite(n) ? n : undefined
}

export function texto(n: number | null | undefined): string {
  return n == null ? '' : String(n)
}

export function ordenarElenco(js: Jogador[]): Jogador[] {
  return [...js].sort(
    (a, b) =>
      POSICOES.indexOf(a.posicao) - POSICOES.indexOf(b.posicao) ||
      (parseInt(a.camisa, 10) || 0) - (parseInt(b.camisa, 10) || 0),
  )
}

export function ordenarRefeicoes(rs: Refeicao[]): Refeicao[] {
  return [...rs].sort((a, b) => a.hora.localeCompare(b.hora))
}
