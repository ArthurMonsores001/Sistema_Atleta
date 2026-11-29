export type Sexo = 'M' | 'F'
export type Posicao = 'Goleiro' | 'Zagueiro' | 'Lateral' | 'Volante' | 'Meia' | 'Ponta' | 'Atacante'
export type Categoria = 'Sub-15' | 'Sub-17' | 'Sub-20' | 'Profissional'
export type Micro = 'MD-4' | 'MD-3' | 'MD-2' | 'MD-1' | 'MD' | 'MD+1' | 'MD+2'
export type Protocolo = 'faulkner' | 'pollock3' | 'pollock7'
export type Densidade = 'siri' | 'brozek'
export type EquacaoTMB = 'cunningham' | 'mifflin' | 'hb'
export type DiaDieta = 'jogo' | 'treino'
export type Pe = 'Direito' | 'Esquerdo' | 'Ambidestro'
export type Dobra = 'peitoral' | 'axilar' | 'triceps' | 'subescapular' | 'abdominal' | 'suprailiaca' | 'coxa'
export type Circunferencia =
  | 'bracoRelaxado'
  | 'bracoContraido'
  | 'torax'
  | 'coxaDireita'
  | 'coxaEsquerda'
  | 'panturrilhaDireita'
  | 'panturrilhaEsquerda'
export type Perfil = 'nutricionista' | 'preparador' | 'psicologo'
export type Nivel = 'ok' | 'atencao' | 'risco' | 'sem'
export type TipoConsulta =
  | 'Acolhimento'
  | 'Acompanhamento'
  | 'Pré-jogo'
  | 'Pós-jogo'
  | 'Pós-lesão'
  | 'Transição de categoria'

export interface Avaliacao {
  id: string
  data: string
  peso: number
  altura: number
  cintura?: number
  quadril?: number
  protocolo: Protocolo
  densidade: Densidade
  tmb: EquacaoTMB
  fatorAtividade: number
  dobras: Partial<Record<Dobra, number>>
  circunferencias?: Partial<Record<Circunferencia, number>>
}

export interface ItemAlimento {
  id: string
  alimento: string
  quantidade: string
  kcal: number
  p: number
  c: number
  g: number
}

export interface Refeicao {
  id: string
  nome: string
  hora: string
  itens: ItemAlimento[]
}

export interface Dieta {
  meta: number | null
  agua?: number | null
  dia: DiaDieta
  orientacoes: string
  refeicoes: Refeicao[]
}

export interface BemEstar {
  fadiga: number
  sono: number
  dor: number
  estresse: number
  humor: number
}

export interface Sessao {
  id: string
  data: string
  micro: Micro
  minutos: number
  pse: number
  distancia?: number
  altaVelocidade?: number
  sprint?: number
  aceleracoes?: number
  desaceleracoes?: number
  cmj?: number
  pesoAntes?: number
  pesoDepois?: number
  bemEstar: BemEstar
  obs: string
}

export interface ConsultaPsi {
  id: string
  data: string
  tipo: TipoConsulta
  humor: number
  ansiedade: number
  confianca: number
  motivacao: number
  notas: string
}

export interface Jogador {
  id: string
  nome: string
  sexo: Sexo
  nascimento: string
  posicao: Posicao
  categoria: Categoria
  camisa: string
  pe: Pe
  objetivo: string
  tags: string[]
  restricoes: string
  historicoClinico: string
  avaliacoes: Avaliacao[]
  dieta: Dieta
  sessoes: Sessao[]
  consultas: ConsultaPsi[]
}

export interface Estado {
  jogadores: Jogador[]
  perfil: Perfil
}
