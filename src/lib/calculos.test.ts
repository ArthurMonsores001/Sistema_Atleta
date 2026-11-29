import assert from 'node:assert/strict'
import {
  analiseMacros,
  cargas,
  classificaIMC,
  diferenca,
  sugestaoAgua,
  faixaRazao,
  idadeEm,
  imc,
  percentualGordura,
  perdaPeso,
  resultadoAvaliacao,
  somaDobras,
  statusJogador,
  totaisDieta,
  ultimaAvaliacao,
} from './calculos.ts'
import { criarSeed } from '../data/seed.ts'

const s = somaDobras({ triceps: 8, subescapular: 9, suprailiaca: 10, abdominal: 13 }, 'faulkner', 'M')
assert.equal(s, 40)
assert.equal(percentualGordura('faulkner', 'siri', 'M', 40, 20).toFixed(1), '11.9')
assert.equal(somaDobras({ triceps: 8 }, 'faulkner', 'M'), null)
assert.ok(Math.abs(percentualGordura('pollock3', 'siri', 'M', 50, 20) - 13.96) < 0.05)
assert.ok(Math.abs(percentualGordura('pollock3', 'brozek', 'M', 50, 20) - 14.15) < 0.05)
assert.equal(imc(72, 176).toFixed(1), '23.2')
assert.equal(classificaIMC(23.2), 'Adequado')
assert.equal(classificaIMC(30), 'Obesidade')
assert.equal(idadeEm('2006-01-19', '2026-01-18'), 19)
assert.equal(idadeEm('2006-01-19', '2026-01-19'), 20)
assert.equal(perdaPeso({ pesoAntes: 80, pesoDepois: 78 }), 2.5)
assert.equal(faixaRazao(1.3).nivel, 'ok')
assert.equal(faixaRazao(1.31).nivel, 'atencao')
assert.equal(faixaRazao(1.51).nivel, 'risco')
assert.equal(faixaRazao(0.79).nivel, 'atencao')

assert.deepEqual(sugestaoAgua(70, { pesoAntes: 70, pesoDepois: 69 }), { base: 2450, reposicao: 1500, total: 3950 })
assert.deepEqual(sugestaoAgua(70), { base: 2450, reposicao: 0, total: 2450 })
assert.equal(sugestaoAgua(null), null)
assert.equal(diferenca(52.6, 54.4)?.toFixed(1), '1.8')
assert.equal(diferenca(52.6), null)

const seed = criarSeed()
const jogador = (nome: string) => seed.find((j) => j.nome === nome)!
const esperado: Record<string, string> = {
  'Rafael Monteiro': 'ok',
  'Caio Nunes': 'ok',
  'Thiago Lemos': 'sem',
  'Mateus Prado': 'atencao',
  'Lucas Andrade': 'atencao',
  'Diego Farias': 'risco',
}
for (const [nome, nivel] of Object.entries(esperado)) assert.equal(statusJogador(jogador(nome)).nivel, nivel, nome)

const lucas = jogador('Lucas Andrade')
assert.equal(resultadoAvaliacao(ultimaAvaliacao(lucas)!, lucas).gordura!.toFixed(1), '11.9')
assert.equal(totaisDieta(lucas.dieta).kcal, 2225)
assert.equal(analiseMacros(lucas.dieta, 72).linhas[1].nivel, 'ok')
assert.ok(statusJogador(jogador('Diego Farias')).motivos.includes('bem-estar 9 de 25'))

const razaoDiego = cargas(jogador('Diego Farias').sessoes).razao!
const razaoCaio = cargas(jogador('Caio Nunes').sessoes).razao!
assert.ok(razaoDiego > 1.25 && razaoDiego < 1.45, `Diego ${razaoDiego}`)
assert.ok(razaoCaio > 0.9 && razaoCaio < 1.1, `Caio ${razaoCaio}`)

console.log(`calculos ok (razão Caio ${razaoCaio.toFixed(2)}, Diego ${razaoDiego.toFixed(2)})`)
