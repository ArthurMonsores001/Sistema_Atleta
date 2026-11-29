import { jsPDF } from 'jspdf'
import autoTable, { type RowInput } from 'jspdf-autotable'
import type { Jogador } from '../types'
import { analiseMacros, totaisItens, ultimaAvaliacao } from './calculos.ts'
import { NOME_DIA, dataBR, fmt, hojeISO, ordenarRefeicoes, semAcento } from './format.ts'

type Cor = [number, number, number]
const ESCURO: Cor = [14, 42, 27]
const GRAMA: Cor = [28, 94, 56]
const TINTA: Cor = [17, 34, 24]
const MUDO: Cor = [83, 101, 90]
const LINHA: Cor = [212, 221, 214]
const CLARO: Cor = [236, 243, 238]
const M = 15
const RODAPE = 18

function ultimaY(doc: jsPDF): number {
  return (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY
}

export function nomeArquivo(j: Jogador): string {
  const slug = semAcento(j.nome)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `plano-alimentar-${slug || 'jogador'}-${hojeISO()}.pdf`
}

export function gerarPdfDieta(j: Jogador): string {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const largura = doc.internal.pageSize.getWidth()
  const altura = doc.internal.pageSize.getHeight()
  const util = largura - 2 * M
  const d = j.dieta
  const peso = ultimaAvaliacao(j)?.peso ?? null
  const { total, linhas } = analiseMacros(d, peso)

  doc.setFillColor(...ESCURO)
  doc.rect(0, 0, largura, 30, 'F')
  doc.setFillColor(...GRAMA)
  doc.rect(0, 30, largura, 1.5, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text('Plano alimentar', M, 15)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('Raia, saúde e desempenho do elenco', M, 22)
  doc.text(`Emitido em ${dataBR(hojeISO())}`, largura - M, 22, { align: 'right' })

  doc.setTextColor(...TINTA)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.text(j.nome, M, 42)

  const rotulo = (t: string) => ({ content: t, styles: { textColor: MUDO, fontStyle: 'normal' as const } })
  autoTable(doc, {
    startY: 46,
    margin: { left: M, right: M, bottom: RODAPE },
    theme: 'plain',
    styles: { fontSize: 9.5, cellPadding: { top: 1.2, bottom: 1.2, left: 0, right: 2 }, textColor: TINTA, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 38 }, 1: { cellWidth: 52 }, 2: { cellWidth: 38 } },
    body: [
      [rotulo('Posição'), j.posicao, rotulo('Categoria'), j.categoria],
      [rotulo('Camisa'), j.camisa || '-', rotulo('Peso de referência'), peso ? `${fmt(peso)} kg` : 'Sem avaliação'],
      [rotulo('Dia do microciclo'), NOME_DIA[d.dia], rotulo('Meta de energia'), d.meta ? `${fmt(d.meta, 0)} kcal` : 'Não definida'],
      [
        rotulo('Total planejado'),
        `${fmt(total.kcal, 0)} kcal`,
        rotulo('Meta de água'),
        d.agua ? `${fmt(d.agua / 1000, 1)} litros por dia` : 'Não definida',
      ],
      [rotulo('Restrição alimentar'), { content: j.restricoes || 'Nenhuma', colSpan: 3 }],
    ],
  })

  autoTable(doc, {
    startY: ultimaY(doc) + 6,
    margin: { left: M, right: M, bottom: RODAPE },
    theme: 'grid',
    headStyles: { fillColor: GRAMA, textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 9.5, lineColor: LINHA, lineWidth: 0.2, textColor: TINTA },
    columnStyles: {
      0: { cellWidth: 36 },
      1: { cellWidth: 24, halign: 'right' },
      2: { cellWidth: 20, halign: 'right' },
      3: { cellWidth: 26, halign: 'right' },
    },
    head: [['Macronutriente', 'Total (g)', 'g/kg', '% das kcal', 'Recomendado']],
    body: linhas.map((l) => [l.nome, fmt(l.gramas, 0), fmt(l.gkg), `${fmt(l.pct, 0)}%`, l.recomendado]),
  })

  let y = ultimaY(doc) + 10
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('Refeições', M, y)
  y += 3

  for (const r of ordenarRefeicoes(d.refeicoes)) {
    const t = totaisItens(r.itens)
    const corpo: RowInput[] = r.itens.length
      ? r.itens.map((i) => [i.alimento, i.quantidade, fmt(i.kcal, 0), fmt(i.p, 0), fmt(i.c, 0), fmt(i.g, 0)])
      : [[{ content: 'Nenhum alimento cadastrado.', colSpan: 6, styles: { textColor: MUDO } }]]
    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M, top: M, bottom: RODAPE },
      theme: 'grid',
      pageBreak: 'avoid',
      rowPageBreak: 'avoid',
      showHead: 'firstPage',
      showFoot: 'lastPage',
      tableWidth: util,
      styles: { fontSize: 9, lineColor: LINHA, lineWidth: 0.2, textColor: TINTA, cellPadding: 1.8 },
      headStyles: { fillColor: CLARO, textColor: TINTA, fontStyle: 'bold' },
      footStyles: { fillColor: CLARO, textColor: TINTA, fontStyle: 'bold' },
      columnStyles: {
        0: { cellWidth: 64 },
        1: { cellWidth: 36 },
        2: { cellWidth: 20, halign: 'right' },
        3: { cellWidth: 20, halign: 'right' },
        4: { cellWidth: 20, halign: 'right' },
        5: { cellWidth: 20, halign: 'right' },
      },
      head: [
        [
          {
            content: `${r.hora}   ${r.nome}`,
            colSpan: 5,
            styles: { fillColor: ESCURO, textColor: 255, fontSize: 10.5 },
          },
          { content: `${fmt(t.kcal, 0)} kcal`, styles: { fillColor: ESCURO, textColor: 255, halign: 'right', fontSize: 10.5 } },
        ],
        [
          'Alimento',
          'Quantidade',
          { content: 'kcal', styles: { halign: 'right' } },
          { content: 'P (g)', styles: { halign: 'right' } },
          { content: 'C (g)', styles: { halign: 'right' } },
          { content: 'G (g)', styles: { halign: 'right' } },
        ],
      ],
      body: corpo,
      foot: r.itens.length
        ? [['Total', '', fmt(t.kcal, 0), fmt(t.p, 0), fmt(t.c, 0), fmt(t.g, 0)].map((c, i) => ({
            content: c,
            styles: { halign: i > 1 ? ('right' as const) : ('left' as const) },
          }))]
        : undefined,
    })
    y = ultimaY(doc) + 5
  }

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  const textoOrientacoes = doc.splitTextToSize(d.orientacoes.trim() || 'Sem orientações adicionais.', util) as string[]
  const alturaOrientacoes = 10 + textoOrientacoes.length * 5
  if (y + alturaOrientacoes + 30 > altura - RODAPE) {
    doc.addPage()
    y = M + 5
  } else {
    y += 4
  }
  doc.setTextColor(...TINTA)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('Orientações ao jogador', M, y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(textoOrientacoes, M, y + 7, { lineHeightFactor: 1.4 })
  y += alturaOrientacoes + 18

  doc.setDrawColor(...TINTA)
  doc.setLineWidth(0.3)
  doc.line(M, y, M + 90, y)
  doc.setFontSize(9)
  doc.setTextColor(...MUDO)
  doc.text('Nutricionista responsável e CRN', M, y + 5)

  const paginas = doc.getNumberOfPages()
  for (let p = 1; p <= paginas; p++) {
    doc.setPage(p)
    doc.setDrawColor(...LINHA)
    doc.line(M, altura - 13, largura - M, altura - 13)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...MUDO)
    doc.text(
      'Gerado no protótipo Raia com dados fictícios. Não substitui a orientação de um profissional.',
      M,
      altura - 8,
    )
    doc.text(`Página ${p} de ${paginas}`, largura - M, altura - 8, { align: 'right' })
  }

  const nome = nomeArquivo(j)
  doc.save(nome)
  return nome
}
