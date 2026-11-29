# Raia

Este sistema foi desenvolvido pelo grupo **Master of Codes** para um projeto de gestão de atletas na área da saúde. O objetivo é um **protótipo para apresentação**: mostrar como o sistema funciona e como ele aparece na tela. Ele atende jogadores de futebol de base (Sub-15 ao Profissional) e é um trabalho de extensão.

## Protótipo somente no navegador

O Raia roda apenas no navegador, **sem backend** para salvar dados. Tudo o que é cadastrado fica salvo só no navegador usado (`localStorage`), e os dados de exemplo são fictícios. Não há login individual, sincronização entre aparelhos nem backup. Veja os limites em [Limitações](#limitações).

## Áreas do sistema

| Área | O que faz |
|---|---|
| Elenco | Visão geral do time: quem precisa de atenção, gordura média por posição e painel por jogador |
| Perfil | Dados do jogador e situação atual |
| Antropometria | Medidas do corpo e composição corporal (percentual de gordura, massa magra, IMC) |
| Dieta | Estimativa de gasto de energia e orientação de carboidrato por dia de treino ou jogo |
| Desempenho | Carga de treino, bem-estar e alertas (liberado, atenção ou risco) |
| Psicologia | Anotações psicológicas, com acesso restrito a um perfil |

Também gera relatório em PDF.

## Stack

React 18, Vite e TypeScript. Estado global com Context e `useReducer`, persistido no `localStorage` na chave `raia-v1`. Gráficos em HTML e CSS. PDF com `jspdf` e `jspdf-autotable`.

## Perfis de acesso (simulados)

| Perfil | Abas |
|---|---|
| Nutricionista | Perfil, Antropometria, Dieta, Desempenho, Psicologia (bloqueada) |
| Preparador físico | Perfil, Antropometria, Desempenho, Psicologia (bloqueada) |
| Psicólogo | Perfil, Psicologia |

Para entrar como psicólogo é preciso o PIN de demonstração `2468`. O perfil Psicólogo não é salvo: ao recarregar, a página volta para Nutricionista.

**Importante:** esse controle existe só na interface. Qualquer pessoa com acesso ao navegador consegue ler o `localStorage`, inclusive as notas psicológicas. Numa versão real, o acesso precisa ser validado no servidor, com login individual por profissional e permissão por tipo de dado, porque as notas são dados pessoais sensíveis (LGPD, art. 11).

## Fórmulas

S é a soma das dobras do protocolo, em mm. A idade é calculada na data da avaliação.

**Antropometria**

- IMC = peso / altura² (m). Abaixo de 18,5 abaixo do peso; até 24,9 adequado; até 29,9 sobrepeso; 30 ou mais obesidade. Em jogadores o IMC tende a superestimar o excesso de peso.
- Faulkner (padrão): tríceps, subescapular, suprailíaca e abdominal. %G = 0,153 × S + 5,783.
- Pollock 3 dobras: homens peitoral, abdominal e coxa; mulheres tríceps, suprailíaca e coxa.
  - Homens: D = 1,10938 − 0,0008267·S + 0,0000016·S² − 0,0002574·idade
  - Mulheres: D = 1,0994921 − 0,0009929·S + 0,0000023·S² − 0,0001392·idade
- Pollock 7 dobras: peitoral, axilar média, tríceps, subescapular, abdominal, suprailíaca e coxa.
  - Homens: D = 1,112 − 0,00043499·S + 0,00000055·S² − 0,00028826·idade
  - Mulheres: D = 1,097 − 0,00046971·S + 0,00000056·S² − 0,00012828·idade
- Densidade para %G: Siri %G = 495/D − 450; Brozek %G = (4,57/D − 4,142) × 100.
- Massa gorda = peso × %G / 100; massa magra = peso − massa gorda; RCQ = cintura / quadril.
- Circunferências opcionais (cm): braço relaxado, braço contraído, tórax, coxa e panturrilha dos dois lados. O app mostra a diferença em cm entre direita e esquerda e qual lado é menor.

**Energia**

- Cunningham (padrão): TMB = 500 + 22 × massa magra.
- Mifflin-St Jeor: 10·peso + 6,25·altura − 5·idade + 5 (homem) ou − 161 (mulher).
- Harris-Benedict: homem 66,47 + 13,75·peso + 5,003·altura − 6,755·idade; mulher 655,1 + 9,563·peso + 1,85·altura − 4,676·idade.
- GET = TMB × fator de atividade (1,2; 1,375; 1,55; 1,725; 1,9).

**Carga e bem-estar**

- Carga da sessão (UA) = minutos × PSE (método de Foster).
- Carga aguda = soma dos últimos 7 dias; carga crônica = soma dos últimos 28 dias / 4, contando a partir da última sessão.
- Razão aguda:crônica: abaixo de 0,8 abaixo do habitual; 0,8 a 1,3 adequada; 1,3 a 1,5 atenção; acima de 1,5 risco elevado.
- Bem-estar = fadiga + sono + dor muscular + estresse + humor (1 a 5 cada, total de 5 a 25). 19 ou mais bom; 14 a 18 atenção; abaixo de 14 risco.
- Perda de peso na sessão = (antes − depois) / antes × 100. Acima de 2% é alerta de hidratação.
- Status: risco com razão acima de 1,5 ou bem-estar abaixo de 14; atenção com razão acima de 1,3 ou abaixo de 0,8, bem-estar abaixo de 19 ou perda de peso acima de 2%; liberado sem alertas; sem dados quando não há sessão.

**Dieta**

- Carboidrato: 6 a 8 g/kg em MD-1, dia de jogo e MD+1; 3 a 8 g/kg nos demais dias de treino. Proteína e gordura ficam a critério do profissional.
- Água: sugestão diária = 35 ml × peso (kg) + reposição de 1,5 litro por kg perdido na última sessão com pesagem (150% do peso perdido). A meta salva aparece na Dieta e no PDF. A base de 35 ml/kg é uma estimativa geral; o profissional ajusta conforme clima, taxa de suor e cor da urina.

## Fontes

- Collins J. et al. UEFA expert group statement on nutrition in elite football. *British Journal of Sports Medicine*, 2021 (publicado online em 2020).
- Foster C. et al. A new approach to monitoring exercise training. *Journal of Strength and Conditioning Research*, 2001.
- Faulkner J. A. Physiology of swimming and diving, 1968. Jackson A. S. e Pollock M. L., 1978 e 1980. Siri W. E., 1961. Brozek J. et al., 1963.
- Cunningham J. J., 1980. Mifflin M. D. et al., 1990. Harris J. A. e Benedict F. G., 1918.
- Sawka M. N. et al. American College of Sports Medicine position stand: exercise and fluid replacement. *Medicine & Science in Sports & Exercise*, 2007 (reposição de 150% do peso perdido).
- Gabbett T. J. The training-injury prevention paradox. *British Journal of Sports Medicine*, 2016 (razão aguda:crônica).
- McLean B. D. et al., 2010 (questionário de bem-estar).

## Limitações

- Os dados ficam só neste navegador. Limpar os dados do site apaga tudo; o botão "Restaurar exemplo" recarrega o elenco fictício.
- O controle de acesso é simulado na interface e não protege nenhum dado.
- Não há backup, sincronização entre aparelhos nem histórico de alterações.
- Os cálculos são estimativas populacionais e não substituem a avaliação de um profissional.
- O elenco de exemplo é fictício. As datas das sessões são geradas em relação ao dia de hoje.
