import type {
  Avaliacao,
  BemEstar,
  Circunferencia,
  Densidade,
  Dieta,
  DiaDieta,
  Dobra,
  EquacaoTMB,
  ItemAlimento,
  Jogador,
  Nivel,
  Protocolo,
  Sessao,
  Sexo,
} from '../types'

export const DOBRAS: { chave: Dobra; nome: string }[] = [
  { chave: 'peitoral', nome: 'Peitoral' },
  { chave: 'axilar', nome: 'Axilar média' },
  { chave: 'triceps', nome: 'Tríceps' },
  { chave: 'subescapular', nome: 'Subescapular' },
  { chave: 'abdominal', nome: 'Abdominal' },
  { chave: 'suprailiaca', nome: 'Suprailíaca' },
  { chave: 'coxa', nome: 'Coxa' },
]

export const CIRCUNFERENCIAS: { chave: Circunferencia; nome: string }[] = [
  { chave: 'bracoRelaxado', nome: 'Braço relaxado' },
  { chave: 'bracoContraido', nome: 'Braço contraído' },
  { chave: 'torax', nome: 'Tórax' },
  { chave: 'coxaDireita', nome: 'Coxa direita' },
  { chave: 'coxaEsquerda', nome: 'Coxa esquerda' },
  { chave: 'panturrilhaDireita', nome: 'Panturrilha direita' },
  { chave: 'panturrilhaEsquerda', nome: 'Panturrilha esquerda' },
]

export function diferenca(a?: number, b?: number): number | null {
  return a && b ? Math.abs(a - b) : null
}

export const ML_POR_KG = 35
export const REPOSICAO_POR_KG = 1500

export interface SugestaoAgua {
  base: number
  reposicao: number
  total: number
}

export function sugestaoAgua(peso: number | null, ultimaSessao?: Pick<Sessao, 'pesoAntes' | 'pesoDepois'>): SugestaoAgua | null {
  if (!peso) return null
  const perdido = ultimaSessao?.pesoAntes && ultimaSessao.pesoDepois != null ? ultimaSessao.pesoAntes - ultimaSessao.pesoDepois : 0
  const base = Math.round(peso * ML_POR_KG)
  const reposicao = Math.round(Math.max(0, perdido) * REPOSICAO_POR_KG)
  return { base, reposicao, total: base + reposicao }
}

function virgula(n: number, casas: number): string {
  return n.toFixed(casas).replace('.', ',')
}

export function idadeEm(nascimento: string, data: string): number {
  const [na, nm, nd] = nascimento.split('-').map(Number)
  const [da, dm, dd] = data.split('-').map(Number)
  let idade = da - na
  if (dm < nm || (dm === nm && dd < nd)) idade--
  return idade
}

export function dobrasDoProtocolo(protocolo: Protocolo, sexo: Sexo): Dobra[] {
  if (protocolo === 'faulkner') return ['triceps', 'subescapular', 'suprailiaca', 'abdominal']
  if (protocolo === 'pollock3') return sexo === 'M' ? ['peitoral', 'abdominal', 'coxa'] : ['triceps', 'suprailiaca', 'coxa']
  return DOBRAS.map((d) => d.chave)
}

export function somaDobras(dobras: Partial<Record<Dobra, number>>, protocolo: Protocolo, sexo: Sexo): number | null {
  let soma = 0
  for (const chave of dobrasDoProtocolo(protocolo, sexo)) {
    const v = dobras[chave]
    if (v == null || !(v > 0)) return null
    soma += v
  }
  return soma
}

export function densidadeCorporal(protocolo: 'pollock3' | 'pollock7', sexo: Sexo, s: number, idade: number): number {
  if (protocolo === 'pollock3') {
    return sexo === 'M'
      ? 1.10938 - 0.0008267 * s + 0.0000016 * s * s - 0.0002574 * idade
      : 1.0994921 - 0.0009929 * s + 0.0000023 * s * s - 0.0001392 * idade
  }
  return sexo === 'M'
    ? 1.112 - 0.00043499 * s + 0.00000055 * s * s - 0.00028826 * idade
    : 1.097 - 0.00046971 * s + 0.00000056 * s * s - 0.00012828 * idade
}

export function percentualGordura(protocolo: Protocolo, densidade: Densidade, sexo: Sexo, s: number, idade: number): number {
  if (protocolo === 'faulkner') return 0.153 * s + 5.783
  const d = densidadeCorporal(protocolo, sexo, s, idade)
  return densidade === 'siri' ? 495 / d - 450 : (4.57 / d - 4.142) * 100
}

export function imc(peso: number, alturaCm: number): number {
  const m = alturaCm / 100
  return peso / (m * m)
}

export function classificaIMC(v: number): string {
  if (v < 18.5) return 'Abaixo do peso'
  if (v < 25) return 'Adequado'
  if (v < 30) return 'Sobrepeso'
  return 'Obesidade'
}

interface DadosTMB {
  peso: number
  altura: number
  idade: number
  sexo: Sexo
  massaMagra: number | null
}

export function tmb(eq: EquacaoTMB, d: DadosTMB): number | null {
  if (eq === 'cunningham') return d.massaMagra == null ? null : 500 + 22 * d.massaMagra
  if (eq === 'mifflin') return 10 * d.peso + 6.25 * d.altura - 5 * d.idade + (d.sexo === 'M' ? 5 : -161)
  return d.sexo === 'M'
    ? 66.47 + 13.75 * d.peso + 5.003 * d.altura - 6.755 * d.idade
    : 655.1 + 9.563 * d.peso + 1.85 * d.altura - 4.676 * d.idade
}

export interface Resultado {
  idade: number
  soma: number | null
  gordura: number | null
  imc: number
  classeImc: string
  massaGorda: number | null
  massaMagra: number | null
  rcq: number | null
  tmbs: Record<EquacaoTMB, number | null>
  tmb: number | null
  get: number | null
}

export function resultadoAvaliacao(av: Avaliacao, j: Pick<Jogador, 'sexo' | 'nascimento'>): Resultado {
  const idade = idadeEm(j.nascimento, av.data)
  const soma = somaDobras(av.dobras, av.protocolo, j.sexo)
  const gordura = soma == null ? null : percentualGordura(av.protocolo, av.densidade, j.sexo, soma, idade)
  const massaGorda = gordura == null ? null : (av.peso * gordura) / 100
  const massaMagra = massaGorda == null ? null : av.peso - massaGorda
  const dados = { peso: av.peso, altura: av.altura, idade, sexo: j.sexo, massaMagra }
  const tmbs = {
    cunningham: tmb('cunningham', dados),
    mifflin: tmb('mifflin', dados),
    hb: tmb('hb', dados),
  }
  const escolhida = tmbs[av.tmb]
  const valorImc = imc(av.peso, av.altura)
  return {
    idade,
    soma,
    gordura,
    imc: valorImc,
    classeImc: classificaIMC(valorImc),
    massaGorda,
    massaMagra,
    rcq: av.cintura && av.quadril ? av.cintura / av.quadril : null,
    tmbs,
    tmb: escolhida,
    get: escolhida == null ? null : escolhida * av.fatorAtividade,
  }
}

export function ultimaAvaliacao(j: Pick<Jogador, 'avaliacoes'>): Avaliacao | undefined {
  return [...j.avaliacoes].sort((a, b) => a.data.localeCompare(b.data)).at(-1)
}

export function cargaSessao(s: Pick<Sessao, 'minutos' | 'pse'>): number {
  return s.minutos * s.pse
}

function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(ate + 'T00:00:00Z') - Date.parse(de + 'T00:00:00Z')) / 86400000)
}

export function ordenarSessoes(sessoes: Sessao[]): Sessao[] {
  return [...sessoes].sort((a, b) => a.data.localeCompare(b.data))
}

export interface Cargas {
  aguda: number
  cronica: number
  razao: number | null
}

export function cargas(sessoes: Sessao[], referencia?: string): Cargas {
  if (sessoes.length === 0) return { aguda: 0, cronica: 0, razao: null }
  const ref = referencia ?? ordenarSessoes(sessoes).at(-1)!.data
  let aguda = 0
  let total = 0
  for (const s of sessoes) {
    const d = diasEntre(s.data, ref)
    if (d < 0) continue
    if (d < 7) aguda += cargaSessao(s)
    if (d < 28) total += cargaSessao(s)
  }
  const cronica = total / 4
  return { aguda, cronica, razao: cronica > 0 ? aguda / cronica : null }
}

export function faixaRazao(r: number | null): { nivel: Nivel; texto: string } {
  if (r == null) return { nivel: 'sem', texto: 'sem dados' }
  if (r < 0.8) return { nivel: 'atencao', texto: 'abaixo do habitual' }
  if (r <= 1.3) return { nivel: 'ok', texto: 'adequada' }
  if (r <= 1.5) return { nivel: 'atencao', texto: 'atenção' }
  return { nivel: 'risco', texto: 'risco elevado' }
}

export function bemEstarTotal(b: BemEstar): number {
  return b.fadiga + b.sono + b.dor + b.estresse + b.humor
}

export function faixaBemEstar(total: number | null): { nivel: Nivel; texto: string } {
  if (total == null) return { nivel: 'sem', texto: 'sem dados' }
  if (total >= 19) return { nivel: 'ok', texto: 'bom' }
  if (total >= 14) return { nivel: 'atencao', texto: 'atenção' }
  return { nivel: 'risco', texto: 'risco' }
}

export function perdaPeso(s: Pick<Sessao, 'pesoAntes' | 'pesoDepois'>): number | null {
  if (!s.pesoAntes || s.pesoDepois == null) return null
  return ((s.pesoAntes - s.pesoDepois) / s.pesoAntes) * 100
}

export interface StatusJogador extends Cargas {
  nivel: Nivel
  motivos: string[]
  ultima?: Sessao
  bemEstar: number | null
  perda: number | null
}

export function statusJogador(j: Pick<Jogador, 'sessoes'>): StatusJogador {
  const ultima = ordenarSessoes(j.sessoes).at(-1)
  const c = cargas(j.sessoes)
  if (!ultima) return { ...c, nivel: 'sem', motivos: ['nenhuma sessão registrada'], bemEstar: null, perda: null }
  const be = bemEstarTotal(ultima.bemEstar)
  const perda = perdaPeso(ultima)
  const motivos: string[] = []
  let risco = false
  let atencao = false
  if (c.razao != null && c.razao > 1.5) {
    risco = true
    motivos.push(`razão aguda:crônica ${virgula(c.razao, 2)}`)
  } else if (c.razao != null && (c.razao > 1.3 || c.razao < 0.8)) {
    atencao = true
    motivos.push(`razão aguda:crônica ${virgula(c.razao, 2)}`)
  }
  if (be < 14) risco = true
  else if (be < 19) atencao = true
  if (be < 19) motivos.push(`bem-estar ${be} de 25`)
  if (perda != null && perda > 2) {
    atencao = true
    motivos.push(`perda de peso de ${virgula(perda, 1)}% na sessão`)
  }
  return { ...c, nivel: risco ? 'risco' : atencao ? 'atencao' : 'ok', motivos, ultima, bemEstar: be, perda }
}

export function carboRecomendado(dia: DiaDieta): [number, number] {
  return dia === 'jogo' ? [6, 8] : [3, 8]
}

export interface Totais {
  kcal: number
  p: number
  c: number
  g: number
}

export function totaisItens(itens: ItemAlimento[]): Totais {
  return itens.reduce((t, i) => ({ kcal: t.kcal + i.kcal, p: t.p + i.p, c: t.c + i.c, g: t.g + i.g }), {
    kcal: 0,
    p: 0,
    c: 0,
    g: 0,
  })
}

export function totaisDieta(d: Dieta): Totais {
  return totaisItens(d.refeicoes.flatMap((r) => r.itens))
}

export interface LinhaMacro {
  nome: string
  gramas: number
  gkg: number | null
  pct: number
  recomendado: string
  nivel: Nivel | null
}

export function analiseMacros(d: Dieta, peso: number | null): { total: Totais; linhas: LinhaMacro[] } {
  const total = totaisDieta(d)
  const kcalMacros = total.p * 4 + total.c * 4 + total.g * 9
  const [min, max] = carboRecomendado(d.dia)
  const linha = (nome: string, gramas: number, fator: number) => ({
    nome,
    gramas,
    gkg: peso ? gramas / peso : null,
    pct: kcalMacros ? ((gramas * fator) / kcalMacros) * 100 : 0,
  })
  const carbo = linha('Carboidrato', total.c, 4)
  const nivelCarbo: Nivel =
    carbo.gkg == null ? 'sem' : carbo.gkg < min ? 'risco' : carbo.gkg > max ? 'atencao' : 'ok'
  const faixaG = peso ? ` (${Math.round(min * peso)} a ${Math.round(max * peso)} g)` : ''
  return {
    total,
    linhas: [
      { ...linha('Proteína', total.p, 4), recomendado: 'Definido pelo profissional', nivel: null },
      { ...carbo, recomendado: `${min} a ${max} g/kg${faixaG}`, nivel: nivelCarbo },
      { ...linha('Gordura', total.g, 9), recomendado: 'Definido pelo profissional', nivel: null },
    ],
  }
}
