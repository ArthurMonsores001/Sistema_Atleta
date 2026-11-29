# Prompt: protótipo Raia em React

Quero que você construa um protótipo web chamado **Raia**, um sistema de saúde e desempenho para jogadores de futebol de base (Sub-15 a Profissional). É um trabalho de extensão da faculdade, então o objetivo é um protótipo simples, funcional e bem organizado, sem backend. Se eu anexar o arquivo `index.html` da versão atual, use-o como referência de comportamento, cálculos e visual, mas reescreva tudo em React com componentes.

## Stack e regras gerais

- React 18 + Vite + TypeScript.
- Sem backend. Os dados ficam no `localStorage` (chave `raia-v1`), com dados de exemplo carregados na primeira abertura e um botão "Restaurar exemplo".
- Estado global com Context + `useReducer` (sem Redux). Persistir no `localStorage` a cada mudança.
- CSS simples: um arquivo de variáveis (tokens) e CSS Modules ou um único `styles.css`. Sem bibliotecas de UI.
- Bibliotecas permitidas: `jspdf` e `jspdf-autotable` (PDF). Nada além disso, a não ser que seja realmente necessário.
- Todo texto da interface em português do Brasil.
- **Não use comentários no código** (nem `//`, nem JSDoc). Explicações ficam fora do código.
- **Nunca use travessão (—) nos textos da interface ou do PDF.**
- Responsivo até 360 px de largura, com foco visível nos controles e alvos de toque de pelo menos 44 px.

## Estrutura de pastas sugerida

```
src/
  main.tsx
  App.tsx
  styles/tokens.css
  styles/global.css
  types.ts
  data/seed.ts
  store/AppContext.tsx
  store/reducer.ts
  lib/calculos.ts
  lib/format.ts
  lib/pdf.ts
  components/
    Header.tsx
    Sidebar.tsx
    Placar.tsx
    StatusPip.tsx
    PinDialog.tsx
    NovoJogadorDialog.tsx
  pages/
    Elenco.tsx
    Jogador.tsx
    abas/Perfil.tsx
    abas/Antropometria.tsx
    abas/Dieta.tsx
    abas/Desempenho.tsx
    abas/Psicologia.tsx
```

## Perfis de acesso (simulados)

Um seletor no cabeçalho define quem está usando o sistema:

| Perfil | Abas visíveis |
|---|---|
| Nutricionista | Perfil, Antropometria, Dieta, Desempenho, Psicologia (bloqueada) |
| Preparador físico | Perfil, Antropometria, Desempenho, Psicologia (bloqueada) |
| Psicólogo | Perfil, Psicologia |

- Para trocar para Psicólogo, abrir um diálogo pedindo PIN. O PIN de demonstração é `2468` e aparece escrito no diálogo. Com o PIN errado, mostrar "PIN incorreto. Confira e tente de novo." e manter o perfil anterior.
- Para outros perfis, a aba Psicologia mostra um bloqueio: "Área restrita ao psicólogo", com o botão "Entrar como psicólogo".
- O perfil Psicólogo não é salvo no `localStorage`. Ao recarregar, a página volta para Nutricionista.
- Deixar claro, na tela ou num README, que esse controle é só de interface. Numa versão real, ele precisa ser feito no servidor, com login por profissional, porque as notas são dados sensíveis (LGPD).

## Modelo de dados (`types.ts`)

```ts
type Sexo = 'M' | 'F'
type Posicao = 'Goleiro' | 'Zagueiro' | 'Lateral' | 'Volante' | 'Meia' | 'Ponta' | 'Atacante'
type Categoria = 'Sub-15' | 'Sub-17' | 'Sub-20' | 'Profissional'
type Micro = 'MD-4' | 'MD-3' | 'MD-2' | 'MD-1' | 'MD' | 'MD+1' | 'MD+2'
type Protocolo = 'faulkner' | 'pollock3' | 'pollock7'
type Densidade = 'siri' | 'brozek'
type EquacaoTMB = 'cunningham' | 'mifflin' | 'hb'
type DiaDieta = 'jogo' | 'treino'

interface Avaliacao {
  id: string; data: string; peso: number; altura: number;
  cintura?: number; quadril?: number;
  protocolo: Protocolo; densidade: Densidade; tmb: EquacaoTMB; fatorAtividade: number;
  dobras: Partial<Record<'peitoral'|'axilar'|'triceps'|'subescapular'|'abdominal'|'suprailiaca'|'coxa', number>>
}

interface ItemAlimento { id: string; alimento: string; quantidade: string; kcal: number; p: number; c: number; g: number }
interface Refeicao { id: string; nome: string; hora: string; itens: ItemAlimento[] }
interface Dieta { meta: number | null; dia: DiaDieta; orientacoes: string; refeicoes: Refeicao[] }

interface BemEstar { fadiga: number; sono: number; dor: number; estresse: number; humor: number }
interface Sessao {
  id: string; data: string; micro: Micro; minutos: number; pse: number;
  distancia?: number; altaVelocidade?: number; sprint?: number;
  aceleracoes?: number; desaceleracoes?: number; cmj?: number;
  pesoAntes?: number; pesoDepois?: number;
  bemEstar: BemEstar; obs: string
}

interface ConsultaPsi {
  id: string; data: string;
  tipo: 'Acolhimento' | 'Acompanhamento' | 'Pré-jogo' | 'Pós-jogo' | 'Pós-lesão' | 'Transição de categoria';
  humor: number; ansiedade: number; confianca: number; motivacao: number; notas: string
}

interface Jogador {
  id: string; nome: string; sexo: Sexo; nascimento: string;
  posicao: Posicao; categoria: Categoria; camisa: string;
  pe: 'Direito' | 'Esquerdo' | 'Ambidestro'; objetivo: string;
  tags: string[]; restricoes: string; historicoClinico: string;
  avaliacoes: Avaliacao[]; dieta: Dieta; sessoes: Sessao[]; consultas: ConsultaPsi[]
}
```

## Cálculos (`lib/calculos.ts`)

Funções puras, todas testáveis. A idade é calculada na data da avaliação. S é a soma das dobras em mm.

**IMC** = peso / (altura em m)². Classificação: < 18,5 abaixo do peso; < 25 adequado; < 30 sobrepeso; ≥ 30 obesidade. Mostrar o aviso de que, em jogadores, o IMC tende a superestimar o excesso de peso.

**Dobras usadas por protocolo**
- Faulkner (padrão do app): tríceps, subescapular, suprailíaca, abdominal.
- Pollock 3 homens: peitoral, abdominal, coxa. Pollock 3 mulheres: tríceps, suprailíaca, coxa.
- Pollock 7: peitoral, axilar média, tríceps, subescapular, abdominal, suprailíaca, coxa.

**% de gordura**
- Faulkner: %G = 0,153 × S + 5,783 (não usa densidade; desabilitar o seletor de densidade).
- Pollock 3 homens: D = 1,10938 − 0,0008267·S + 0,0000016·S² − 0,0002574·idade
- Pollock 3 mulheres: D = 1,0994921 − 0,0009929·S + 0,0000023·S² − 0,0001392·idade
- Pollock 7 homens: D = 1,112 − 0,00043499·S + 0,00000055·S² − 0,00028826·idade
- Pollock 7 mulheres: D = 1,097 − 0,00046971·S + 0,00000056·S² − 0,00012828·idade
- Siri: %G = 495/D − 450. Brozek: %G = (4,57/D − 4,142) × 100.

**Composição**: massa gorda = peso × %G / 100; massa magra = peso − massa gorda; RCQ = cintura / quadril.

**TMB (kcal/dia)**
- Cunningham (padrão): 500 + 22 × massa magra.
- Mifflin-St Jeor: 10·peso + 6,25·altura − 5·idade + 5 (homem) ou − 161 (mulher).
- Harris-Benedict (original): homem 66,47 + 13,75·peso + 5,003·altura − 6,755·idade; mulher 655,1 + 9,563·peso + 1,85·altura − 4,676·idade.

**GET** = TMB escolhida × fator de atividade (1,2; 1,375; 1,55; 1,725; 1,9).

**Carga de treino**
- Carga da sessão (UA) = minutos × PSE (método de Foster).
- Carga aguda = soma das cargas dos últimos 7 dias.
- Carga crônica = soma dos últimos 28 dias / 4.
- Razão aguda:crônica = aguda / crônica. Faixas: < 0,8 abaixo do habitual; 0,8 a 1,3 adequada; 1,3 a 1,5 atenção; > 1,5 risco elevado.
- Bem-estar = soma de fadiga, sono, dor muscular, estresse e humor (cada um de 1 pior a 5 melhor), total de 5 a 25. ≥ 19 bom; 14 a 18 atenção; < 14 risco.
- Perda de peso na sessão (%) = (antes − depois) / antes × 100. Acima de 2% é alerta de hidratação.

**Status do jogador** (com base na última sessão)
- Risco (vermelho): razão aguda:crônica > 1,5 ou bem-estar < 14.
- Atenção (amarelo): razão > 1,3 ou < 0,8, bem-estar < 19 ou perda de peso > 2%.
- Liberado (verde): nenhum alerta.
- Sem dados (cinza): nenhuma sessão registrada.
- Guardar também a lista de motivos em texto, por exemplo "bem-estar 9 de 25".

**Carboidrato recomendado na dieta** (declaração de especialistas da UEFA, 2020)
- MD-1, dia de jogo ou MD+1: 6 a 8 g/kg.
- Demais dias de treino: 3 a 8 g/kg.
- Proteína e gordura: "definido pelo profissional".

## Telas

### Cabeçalho
Nome "Raia", subtítulo "Saúde e desempenho do elenco", seletor "Entrar como" e o botão "Restaurar exemplo" (pede confirmação com um segundo clique).

### Barra lateral
- Botão "Visão do elenco".
- Título "Relação de jogadores", busca por nome, posição ou categoria.
- Lista ordenada por posição e camisa: número grande, nome, posição abreviada (GOL, ZAG, LAT, VOL, MEI, PON, ATA), categoria e um pequeno "cartão" colorido com o status.
- Botão "Cadastrar jogador", que abre um diálogo com nome, sexo, nascimento, posição, categoria, camisa, pé dominante e objetivo. Jogadores novos começam com as refeições Café da manhã 07:00, Almoço 12:00, Pré-treino 15:30 e Jantar 20:00.

### Visão do elenco (tela inicial)
1. Título e uma frase explicando o resumo.
2. Placar (faixa escura com 4 indicadores): jogadores avaliados, gordura média, carga média em 7 dias e número de alertas.
3. Dois painéis lado a lado: "Precisam de atenção" (lista com cartão, nome clicável e motivos) e "Gordura média por posição" (barras horizontais).
4. "Painel por jogador": tabela com status, nome, posição, % gordura, carga 7 dias, razão aguda:crônica, bem-estar e perda de peso, com cores por faixa.

### Jogador
Cabeçalho com um selo verde contendo o número da camisa, o nome e os dados (posição, categoria, idade, pé). Abaixo, as abas conforme o perfil.

**Perfil**: formulário editável com todos os dados, tags separadas por vírgula, restrições alimentares e histórico de lesões. Ao lado, "Situação atual" com status, tags e um resumo (última avaliação, peso, % gordura, massa magra, GET, sessões e jogos registrados). O botão "Excluir jogador" pede um segundo clique de confirmação.

**Antropometria**
- Formulário "Nova avaliação": data, peso, altura, cintura, quadril, fator de atividade, protocolo, densidade e equação de TMB.
- Grade com as 7 dobras. As que entram no protocolo escolhido ficam destacadas; as outras ficam esmaecidas.
- Painel de resultado ao lado, atualizado em tempo real: % de gordura grande, soma das dobras, IMC, massa gorda, massa magra, RCQ, as três TMBs (com a escolhida destacada) e o GET num bloco escuro.
- O formulário começa preenchido com a última avaliação e a data de hoje.
- Histórico: data, peso, soma das dobras, % gordura com a variação em relação à avaliação anterior (verde se caiu, vermelho se subiu), massa magra, GET, protocolo e excluir.

**Dieta**
- Topo: "Plano alimentar", peso de referência (da última avaliação), seletor do dia do microciclo e o botão "Gerar PDF", com uma mensagem de status ao lado.
- Bloco de energia: total do dia em kcal, barra até a meta e uma frase como "Faltam 975 kcal para a meta de 3.200". Campo para a meta, com o botão "Salvar meta" e o link "Usar o gasto energético total".
- Tabela de macronutrientes: total, g/kg, % das kcal e recomendado, mais uma barra empilhada com a distribuição. O carboidrato fica verde dentro da faixa, vermelho abaixo e amarelo acima. Mostrar a restrição alimentar do jogador, se houver.
- Refeições ordenadas por horário. No título de cada uma, o horário e o nome são editáveis, além do total de kcal e macros. Abaixo, a tabela de alimentos com o botão "Remover" e um formulário recolhível "Adicionar alimento" (alimento, quantidade, kcal, proteína, carboidrato, gordura). "Excluir refeição" pede confirmação.
- Formulário "Nova refeição" com nome e horário.
- Campo "Orientações ao jogador", salvo enquanto a pessoa digita.

**PDF da dieta (`lib/pdf.ts`)**, A4, gerado com jsPDF + autotable:
- Faixa escura no topo com "Plano alimentar", o subtítulo e a data de emissão.
- Nome do jogador, posição, categoria, camisa, peso de referência, dia do microciclo, meta, total planejado e restrição.
- Tabela de macronutrientes.
- Cada refeição com horário, nome e kcal, tabela de alimentos com larguras fixas, números alinhados à direita e uma linha de total. Não quebrar uma refeição entre páginas quando ela couber inteira na página seguinte.
- Orientações, linha de assinatura "Nutricionista responsável e CRN" e, no rodapé de cada página, "Gerado no protótipo Raia com dados fictícios. Não substitui a orientação de um profissional." mais "Página X de Y".
- Nome do arquivo: `plano-alimentar-<nome-sem-acento>-<AAAA-MM-DD>.pdf`.

**Desempenho**
- Placar: carga em 7 dias, razão aguda:crônica com a faixa, último jogo (distância em km, metros em alta velocidade e em sprint) e bem-estar da última sessão com a perda de peso.
- Gráfico de barras com a carga das últimas 12 sessões (treino em verde, jogo em escuro, com o rótulo do dia do microciclo embaixo).
- Gráfico de barras do bem-estar dessas sessões, colorido pela faixa.
- Formulário "Registrar sessão ou jogo": data, dia do microciclo, minutos, PSE (validar de 0 a 10), um bloco "GPS (opcional)" com distância, alta velocidade, sprint, acelerações, desacelerações e salto CMJ, peso antes e depois, os 5 itens de bem-estar (1 a 5) e observações.
- Tabela de sessões com todas as colunas e excluir.
- Gráficos feitos com HTML e CSS (divs com altura em %), sem biblioteca de gráficos.

**Psicologia** (somente no perfil Psicólogo)
- Formulário "Registrar consulta": data, tipo, humor, ansiedade, confiança e motivação (1 a 5) e notas.
- Lista das consultas anteriores, da mais recente para a mais antiga, com excluir.
- Texto fixo: "Escalas de 1 a 5. As notas só aparecem para o perfil Psicólogo."

## Visual

Simples e moderno, com identidade de futebol sem exageros.

```css
--grass: #1c5e38;
--deep: #0e2a1b;
--chalk: #f6f8f4;
--surface: #ffffff;
--ink: #112218;
--mute: #53655a;
--rule: #d4ddd6;
--yellow: #e9b500;
--red: #c8102e;
--ok: #1b7a44;
```

- Fontes do Google: **Barlow Condensed** (títulos, números e placar) e **Barlow** (texto).
- Cabeçalho na cor `--deep` com uma borda inferior `--grass`. Fundo da página em `--chalk`, painéis em `--surface` com borda `--rule` e raio de 12 px.
- O "placar" é uma faixa `--deep` dividida em células, com o número grande em Barlow Condensed.
- O status usa um pequeno retângulo inclinado, como um cartão de árbitro: verde, amarelo, vermelho ou cinza.
- Números alinhados à direita nas tabelas, com `font-variant-numeric: tabular-nums`.
- Suporte a tema escuro com `light-dark()` ou `prefers-color-scheme`.
- Não usar: rótulos em caixa alta acima dos títulos, separadores com ponto médio (A · B), setas em botões, sombras pesadas nem gradientes decorativos.

## Dados de exemplo (`data/seed.ts`)

Elenco Sub-20 fictício com 6 jogadores:

| Camisa | Nome | Posição | Situação pensada |
|---|---|---|---|
| 1 | Rafael Monteiro | Goleiro | Liberado |
| 2 | Caio Nunes | Lateral | Liberado |
| 4 | Thiago Lemos | Zagueiro (Sub-17) | Sem avaliações nem sessões |
| 5 | Mateus Prado | Volante | Atenção (bem-estar 16) |
| 10 | Lucas Andrade | Meia | Atenção (bem-estar 17), dieta completa com 4 refeições e orientações, restrição de lactose, uma consulta psicológica |
| 9 | Diego Farias | Atacante | Risco (bem-estar 9, carga maior na última semana) |

- Gerar 4 semanas de sessões por jogador com o microciclo MD-4, MD-3, MD-1, MD, MD+1 (dias 27, 26, 24, 23, 22 atrás e assim por diante), com datas relativas a hoje, para a razão aguda:crônica ficar realista (perto de 1,0, e cerca de 1,3 para o Diego).
- Antropometria pelo protocolo Faulkner para quem tem avaliação.
- Mostrar em algum lugar da interface: "Elenco fictício para demonstração. Os dados ficam salvos só neste navegador."

## Critérios de pronto

- `npm run dev` abre o app com o elenco de exemplo, e todas as abas funcionam sem erros no console.
- Para o Lucas Andrade, com dobras de tríceps 8, subescapular 9, suprailíaca 10 e abdominal 13, o % de gordura por Faulkner é 11,9%.
- Trocar para Psicólogo sem o PIN correto não libera a aba.
- O PDF da dieta baixa com todas as refeições e acentos corretos.
- Funciona bem em 1440 px e em 390 px de largura.
- Um README curto explicando como rodar o projeto, as fórmulas usadas, as fontes (UEFA 2020 e Foster para a PSE) e as limitações (dados no navegador, acesso simulado).
