import type { Avaliacao, BemEstar, Dieta, ItemAlimento, Jogador, Micro, Refeicao, Sessao } from '../types'
import { diasAtras, uid } from '../lib/format.ts'

export function refeicoesPadrao(): Refeicao[] {
  return [
    ['Café da manhã', '07:00'],
    ['Almoço', '12:00'],
    ['Pré-treino', '15:30'],
    ['Jantar', '20:00'],
  ].map(([nome, hora]) => ({ id: uid(), nome, hora, itens: [] }))
}

export function dietaVazia(): Dieta {
  return { meta: null, agua: null, dia: 'treino', orientacoes: '', refeicoes: refeicoesPadrao() }
}

type DadosBase = Pick<Jogador, 'nome' | 'sexo' | 'nascimento' | 'posicao' | 'categoria' | 'camisa' | 'pe' | 'objetivo'>

export function criarJogador(base: DadosBase, extra: Partial<Jogador> = {}): Jogador {
  return {
    id: uid(),
    tags: [],
    restricoes: '',
    historicoClinico: '',
    avaliacoes: [],
    dieta: dietaVazia(),
    sessoes: [],
    consultas: [],
    ...base,
    ...extra,
  }
}

const PLANO: [Micro, number, number, number][] = [
  ['MD-4', 27, 75, 6],
  ['MD-3', 26, 70, 7],
  ['MD-1', 24, 50, 3],
  ['MD', 23, 95, 8],
  ['MD+1', 22, 40, 2],
]

const DISTANCIA: Partial<Record<Micro, number>> = { 'MD-4': 6.8, 'MD-3': 5.9, 'MD-1': 3.4, MD: 10.6, 'MD+1': 2.2 }

interface OpcoesSessoes {
  peso: number
  ultimoBemEstar: BemEstar
  obsUltima?: string
  goleiro?: boolean
  semanaForte?: boolean
}

function gerarSessoes(o: OpcoesSessoes): Sessao[] {
  const lista: Sessao[] = []
  for (let semana = 0; semana < 4; semana++) {
    PLANO.forEach(([micro, dias, min, pse], i) => {
      const forte = o.semanaForte === true && semana === 3
      const ajuste = (((semana * 5 + i) % 3) - 1) * 3
      const ultima = semana === 3 && i === PLANO.length - 1
      const jogo = micro === 'MD'
      const fatorGps = o.goleiro ? 0.5 : 1
      const dist = Math.round(((DISTANCIA[micro] ?? 0) + ajuste * 0.05) * fatorGps * 10) / 10
      lista.push({
        id: uid(),
        data: diasAtras(dias - semana * 7),
        micro,
        minutos: Math.round((min + ajuste) * (forte ? 1.15 : 1)),
        pse: Math.min(10, pse + (forte ? 2 : 0)),
        distancia: dist,
        altaVelocidade: Math.round(dist * 65),
        sprint: Math.round(dist * 17),
        aceleracoes: Math.round(dist * 4.5),
        desaceleracoes: Math.round(dist * 4.2),
        cmj: micro === 'MD-4' ? Math.round(((o.goleiro ? 41 : 38.5) + semana * 0.3) * 10) / 10 : undefined,
        pesoAntes: jogo ? o.peso : undefined,
        pesoDepois: jogo ? Math.round((o.peso - o.peso * 0.013) * 10) / 10 : undefined,
        bemEstar: ultima
          ? o.ultimoBemEstar
          : { fadiga: 4, sono: (semana + i) % 2 ? 5 : 4, dor: 4, estresse: 4, humor: 4 },
        obs: ultima ? (o.obsUltima ?? '') : jogo ? 'Jogo do campeonato.' : '',
      })
    })
  }
  return lista
}

function avaliacao(
  dias: number,
  peso: number,
  altura: number,
  [triceps, subescapular, suprailiaca, abdominal]: [number, number, number, number],
  medidas: { cintura?: number; quadril?: number } = {},
  difCoxa = 0.6,
): Avaliacao {
  return {
    id: uid(),
    data: diasAtras(dias),
    peso,
    altura,
    ...medidas,
    protocolo: 'faulkner',
    densidade: 'siri',
    tmb: 'cunningham',
    fatorAtividade: 1.725,
    dobras: { triceps, subescapular, suprailiaca, abdominal },
    circunferencias: circunferenciasDe(peso, altura, difCoxa),
  }
}

function circunferenciasDe(peso: number, altura: number, difCoxa: number) {
  const r = (n: number) => Math.round(n * 10) / 10
  const braco = r(peso * 0.39)
  const coxa = r(peso * 0.73)
  const panturrilha = r(peso * 0.5)
  return {
    bracoRelaxado: braco,
    bracoContraido: r(braco + 2.4),
    torax: r(altura * 0.55),
    coxaDireita: coxa,
    coxaEsquerda: r(coxa - difCoxa),
    panturrilhaDireita: panturrilha,
    panturrilhaEsquerda: r(panturrilha - 0.3),
  }
}

function item(alimento: string, quantidade: string, kcal: number, p: number, c: number, g: number): ItemAlimento {
  return { id: uid(), alimento, quantidade, kcal, p, c, g }
}

function dietaLucas(): Dieta {
  return {
    meta: 3200,
    agua: 3500,
    dia: 'treino',
    orientacoes:
      'Beber 500 ml de água 2 horas antes do treino e repor 150% do peso perdido depois da sessão. Evitar laticínios com lactose e preferir as versões sem lactose. Fazer a refeição pré-treino pelo menos 1 hora antes do início.',
    refeicoes: [
      {
        id: uid(),
        nome: 'Café da manhã',
        hora: '07:00',
        itens: [
          item('Pão integral', '2 fatias', 140, 6, 24, 2),
          item('Ovos mexidos', '2 unidades', 156, 13, 1, 11),
          item('Banana prata', '1 unidade', 97, 1, 25, 0),
          item('Bebida vegetal de aveia', '200 ml', 90, 1, 16, 3),
        ],
      },
      {
        id: uid(),
        nome: 'Almoço',
        hora: '12:00',
        itens: [
          item('Arroz branco', '200 g', 260, 5, 56, 1),
          item('Feijão carioca', '1 concha', 105, 7, 19, 1),
          item('Frango grelhado', '150 g', 240, 45, 0, 6),
          item('Salada com azeite', '1 prato', 90, 2, 6, 7),
        ],
      },
      {
        id: uid(),
        nome: 'Pré-treino',
        hora: '15:30',
        itens: [
          item('Tapioca com mel', '1 unidade', 220, 1, 52, 0),
          item('Suco de laranja', '300 ml', 135, 2, 32, 0),
        ],
      },
      {
        id: uid(),
        nome: 'Jantar',
        hora: '20:00',
        itens: [
          item('Macarrão', '200 g', 310, 11, 62, 2),
          item('Carne moída', '120 g', 250, 30, 0, 14),
          item('Legumes cozidos', '150 g', 60, 3, 12, 0),
          item('Azeite de oliva', '1 colher de sopa', 72, 0, 0, 8),
        ],
      },
    ],
  }
}

export function criarSeed(): Jogador[] {
  return [
    criarJogador(
      {
        nome: 'Rafael Monteiro',
        sexo: 'M',
        nascimento: '2006-03-14',
        posicao: 'Goleiro',
        categoria: 'Sub-20',
        camisa: '1',
        pe: 'Direito',
        objetivo: 'Manter a massa magra e melhorar a potência de salto.',
      },
      {
        tags: ['Capitão'],
        avaliacoes: [
          avaliacao(70, 83, 188, [11, 12, 13, 15], { cintura: 84, quadril: 99 }),
          avaliacao(8, 82, 188, [10, 11, 12, 15], { cintura: 83, quadril: 99 }),
        ],
        sessoes: gerarSessoes({
          peso: 82,
          goleiro: true,
          ultimoBemEstar: { fadiga: 4, sono: 5, dor: 4, estresse: 4, humor: 4 },
        }),
      },
    ),
    criarJogador(
      {
        nome: 'Caio Nunes',
        sexo: 'M',
        nascimento: '2006-08-02',
        posicao: 'Lateral',
        categoria: 'Sub-20',
        camisa: '2',
        pe: 'Esquerdo',
        objetivo: 'Ganhar massa muscular sem perder velocidade.',
      },
      {
        avaliacoes: [avaliacao(12, 70, 175, [7, 8, 9, 11], { cintura: 76, quadril: 92 })],
        sessoes: gerarSessoes({
          peso: 70,
          ultimoBemEstar: { fadiga: 4, sono: 4, dor: 4, estresse: 4, humor: 4 },
        }),
      },
    ),
    criarJogador(
      {
        nome: 'Thiago Lemos',
        sexo: 'M',
        nascimento: '2009-05-21',
        posicao: 'Zagueiro',
        categoria: 'Sub-17',
        camisa: '4',
        pe: 'Direito',
        objetivo: 'Adaptação ao treino do Sub-20.',
      },
      { tags: ['Treina com o Sub-20'] },
    ),
    criarJogador(
      {
        nome: 'Mateus Prado',
        sexo: 'M',
        nascimento: '2005-11-30',
        posicao: 'Volante',
        categoria: 'Sub-20',
        camisa: '5',
        pe: 'Direito',
        objetivo: 'Reduzir o percentual de gordura em 1 ponto até o fim do turno.',
      },
      {
        tags: ['Alta intensidade'],
        avaliacoes: [avaliacao(15, 76, 180, [9, 10, 11, 14], { cintura: 81, quadril: 96 })],
        sessoes: gerarSessoes({
          peso: 76,
          ultimoBemEstar: { fadiga: 3, sono: 3, dor: 3, estresse: 3, humor: 4 },
          obsUltima: 'Relatou cansaço acumulado depois do jogo.',
        }),
      },
    ),
    criarJogador(
      {
        nome: 'Lucas Andrade',
        sexo: 'M',
        nascimento: '2006-01-19',
        posicao: 'Meia',
        categoria: 'Sub-20',
        camisa: '10',
        pe: 'Esquerdo',
        objetivo: 'Manter o peso e melhorar a recuperação entre os jogos.',
      },
      {
        tags: ['Criador de jogadas', 'Restrição alimentar'],
        restricoes: 'Intolerância à lactose.',
        historicoClinico: 'Entorse de tornozelo esquerdo no Sub-17, sem sequelas.',
        avaliacoes: [
          avaliacao(60, 73, 176, [9, 10, 11, 14], { cintura: 79, quadril: 94 }),
          avaliacao(5, 72, 176, [8, 9, 10, 13], { cintura: 78, quadril: 94 }),
        ],
        dieta: dietaLucas(),
        sessoes: gerarSessoes({
          peso: 72,
          ultimoBemEstar: { fadiga: 3, sono: 4, dor: 3, estresse: 3, humor: 4 },
        }),
        consultas: [
          {
            id: uid(),
            data: diasAtras(10),
            tipo: 'Acompanhamento',
            humor: 4,
            ansiedade: 3,
            confianca: 3,
            motivacao: 4,
            notas:
              'Relata ansiedade com a possível subida para o profissional. Combinado exercício de respiração antes dos jogos e nova conversa em duas semanas.',
          },
        ],
      },
    ),
    criarJogador(
      {
        nome: 'Diego Farias',
        sexo: 'M',
        nascimento: '2005-07-07',
        posicao: 'Atacante',
        categoria: 'Sub-20',
        camisa: '9',
        pe: 'Direito',
        objetivo: 'Retorno seguro depois da lesão e ganho de potência.',
      },
      {
        tags: ['Retorno de lesão'],
        historicoClinico: 'Lesão muscular grau 1 no posterior da coxa direita há 3 meses.',
        avaliacoes: [
          avaliacao(65, 80, 182, [9, 10, 11, 14], { cintura: 82, quadril: 97 }),
          avaliacao(9, 79, 182, [9, 10, 12, 15], { cintura: 82, quadril: 97 }, -1.8),
        ],
        sessoes: gerarSessoes({
          peso: 79,
          semanaForte: true,
          ultimoBemEstar: { fadiga: 2, sono: 2, dor: 1, estresse: 2, humor: 2 },
          obsUltima: 'Dor na posterior da coxa e noite mal dormida.',
        }),
      },
    ),
  ]
}
