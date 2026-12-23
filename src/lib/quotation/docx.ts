import 'server-only';
import { readFile } from 'node:fs/promises';
import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, Footer, Header, HeadingLevel, ImageRun,
  LevelFormat, LineRuleType, Packer, PageNumber, Paragraph, Table, TableCell, TableLayoutType, TableRow,
  TabStopType, TextRun, VerticalAlign, WidthType,
  type IParagraphOptions, type IRunOptions,
} from 'docx';
import { LOGO_PATH, LOGO_RATIO } from './assets';
import {
  BRAND, COLORS, buildDocument, parseBold, type Align, type Block, type Line, type TableBlock,
} from './document';
import type { QuotationData } from './schema';

const CM = 567; // twips
const PAGE_WIDTH = 17 * CM;
const SIDE_MARGIN = 1134;
/** How far the coloured header band extends past the text on each side. */
const BAND_MARGIN = SIDE_MARGIN + 120;
const LABEL_WIDTH = Math.round(4.2 * CM);
const hex = (color: string) => color.slice(1);
const NAVY = hex(COLORS.navy);
const PALE = hex(COLORS.pale);
const WHITE = hex(COLORS.white);
const MUTED = hex(COLORS.muted);
/** Table text, in half-points. */
const SMALL = 21;

const ALIGN = {
  left: AlignmentType.LEFT,
  center: AlignmentType.CENTER,
  right: AlignmentType.RIGHT,
} as const;

const runs = (text: string, options: IRunOptions = {}) =>
  parseBold(text).map((run) => new TextRun({ ...options, text: run.text, bold: run.bold || options.bold }));

function para(text: string, run: IRunOptions = {}, options: IParagraphOptions = {}) {
  return new Paragraph({ spacing: { before: 0, after: 0 }, ...options, children: runs(text, run) });
}

function lineParagraph(
  line: Line,
  { align = 'left', size, after = 0, keepNext }: { align?: Align; size?: number; after?: number; keepNext?: boolean } = {},
) {
  const level = line.level ?? 0;
  const spacing = { before: 0, after };
  if (line.marker === '•') {
    return para(line.text, { size }, { spacing, keepNext, numbering: { reference: 'bullets', level } });
  }
  if (line.marker) {
    // Typed numbers are kept as text so they always match what the admin wrote.
    const left = 340 * (level + 1);
    return new Paragraph({
      spacing, keepNext,
      indent: { left, hanging: 340 },
      tabStops: [{ type: TabStopType.LEFT, position: left }],
      children: [new TextRun({ text: `${line.marker}\t`, size }), ...runs(line.text, { size })],
    });
  }
  return para(line.text, { size }, {
    spacing, keepNext, alignment: ALIGN[align], indent: level ? { left: 340 * level } : undefined,
  });
}

const edge = { style: BorderStyle.SINGLE, size: 4, color: hex(COLORS.line) };
const none = { style: BorderStyle.NONE, size: 0, color: 'auto' };
const borders = (b: typeof edge | typeof none) =>
  ({ top: b, bottom: b, left: b, right: b, insideHorizontal: b, insideVertical: b });

function makeTable(
  widths: number[],
  rows: TableRow[],
  { bordered = true, indent }: { bordered?: boolean; indent?: number } = {},
) {
  return new Table({
    indent: indent === undefined ? undefined : { size: indent, type: WidthType.DXA },
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    layout: TableLayoutType.FIXED,
    borders: borders(bordered ? edge : none),
    margins: { top: 60, bottom: 60, left: 115, right: 115, marginUnitType: WidthType.DXA },
    rows,
  });
}

function cell(
  width: number,
  children: Paragraph[],
  { fill, span, valign = 'center', border, margins }:
  {
    fill?: string; span?: number; valign?: 'top' | 'center'; border?: string;
    margins?: { top: number; bottom: number; left: number; right: number };
  } = {},
) {
  const line = border ? { style: BorderStyle.SINGLE, size: 4, color: border } : undefined;
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    columnSpan: span,
    shading: fill ? { fill, color: 'auto', type: 'clear' } : undefined,
    margins,
    borders: line && { top: line, bottom: line, left: line, right: line },
    verticalAlign: valign === 'top' ? VerticalAlign.TOP : VerticalAlign.CENTER,
    children,
  });
}

function infoTable(rows: { label: string; lines: Line[] }[]) {
  return makeTable(
    [LABEL_WIDTH, PAGE_WIDTH - LABEL_WIDTH],
    rows.map((row, i) => {
      const keepNext = i < rows.length - 1;
      return new TableRow({
        cantSplit: true,
        children: [
          cell(LABEL_WIDTH, [para(row.label, { size: SMALL, bold: true, color: NAVY }, { keepNext })], { fill: PALE }),
          cell(PAGE_WIDTH - LABEL_WIDTH, row.lines.map((l) => lineParagraph(l, { size: SMALL, keepNext }))),
        ],
      });
    }),
  );
}

function gridTable({ columns, rows, footer, valign }: TableBlock) {
  const widths = columns.map((c) => Math.round(c.width * PAGE_WIDTH));
  const navy = footer.tone === 'navy';
  const starts = footer.cells.map((_, i) =>
    footer.cells.slice(0, i).reduce((sum, c) => sum + (c.span ?? 1), 0));
  return makeTable(widths, [
    new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: columns.map((col, i) =>
        cell(widths[i], [
          para(col.label, { size: SMALL, bold: true, color: WHITE }, { alignment: ALIGN[col.align], keepNext: true }),
        ], { fill: NAVY })),
    }),
    ...rows.map((row) => new TableRow({
      cantSplit: true,
      children: row.map((lines, i) =>
        cell(widths[i], lines.map((l) => lineParagraph(l, { align: columns[i].align, size: SMALL, keepNext: true })), { valign })),
    })),
    new TableRow({
      cantSplit: true,
      children: footer.cells.map((c, i) =>
        cell(
          widths.slice(starts[i], starts[i] + (c.span ?? 1)).reduce((a, b) => a + b, 0),
          [para(c.text, { size: SMALL, bold: true, color: navy ? WHITE : NAVY }, { alignment: ALIGN[c.align] })],
          { fill: navy ? NAVY : PALE, span: c.span },
        )),
    }),
  ]);
}

function renderBlock(block: Block): (Paragraph | Table)[] {
  switch (block.type) {
    case 'heading':
      return [new Paragraph({ heading: HeadingLevel.HEADING_1, keepNext: true, children: runs(block.text) })];
    case 'subheading':
      return [para(block.text, { bold: true }, { spacing: { before: 160, after: 60 }, keepNext: true })];
    case 'paragraph':
      return [para(block.text, {}, { spacing: { after: 120 } })];
    case 'note':
      return [para(block.text, { size: 20, italics: true, color: MUTED }, { spacing: { before: 80, after: 0 } })];
    case 'info':
      return [infoTable(block.rows)];
    case 'table':
      return [gridTable(block)];
    case 'list':
      return block.lines.map((l) => lineParagraph(l, { after: 60 }));
    case 'bank':
      return [makeTable([PAGE_WIDTH], [new TableRow({
        cantSplit: true,
        children: [cell(PAGE_WIDTH, [
          para(`${block.bank}  ${block.number}`, { size: 26, bold: true, color: NAVY }),
          ...(block.holder ? [para(`a.n. ${block.holder}`, { size: SMALL })] : []),
        ], { fill: PALE })],
      })])];
  }
}

export async function renderQuotationDocx(data: QuotationData): Promise<Buffer> {
  const doc = buildDocument(data);
  const logo = await readFile(LOGO_PATH);
  const right = { alignment: AlignmentType.RIGHT };
  const white = { size: 20, color: WHITE };
  const half = Math.round(PAGE_WIDTH / 2);

  // The band overshoots both page edges slightly so no white sliver can show.
  const bandWidths = [BAND_MARGIN + Math.round(1.8 * CM), Math.round(8.2 * CM), BAND_MARGIN + Math.round(7 * CM)];
  const bandPadding = { top: 320, bottom: 320 };
  const band = makeTable(bandWidths, [new TableRow({
    children: [
      cell(bandWidths[0], [new Paragraph({
        children: [new ImageRun({
          type: 'png',
          data: logo,
          transformation: { width: Math.round(51 * LOGO_RATIO), height: 51 },
          altText: { name: 'Logo', title: 'Logo', description: 'Logo TemanTumbuh' },
        })],
      })], { fill: NAVY, border: NAVY, margins: { ...bandPadding, left: BAND_MARGIN, right: 0 } }),
      cell(bandWidths[1], [
        para(BRAND.name, { size: 34, bold: true, color: WHITE }),
        para(BRAND.tagline, { size: SMALL, color: hex(COLORS.mint) }),
      ], { fill: NAVY, border: NAVY }),
      cell(bandWidths[2], [
        para(BRAND.website, white, right),
        para(BRAND.email, white, right),
        para(BRAND.instagram, white, right),
      ], { fill: NAVY, border: NAVY, margins: { ...bandPadding, left: 0, right: BAND_MARGIN } }),
    ],
  })], { bordered: false, indent: -BAND_MARGIN });

  const footer = new Footer({
    children: [new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: PAGE_WIDTH }],
      children: [
        new TextRun({ text: `${BRAND.footer}  ·  ${doc.number}\t`, size: 18, color: MUTED }),
        new TextRun({ children: [PageNumber.CURRENT], size: 18, color: MUTED }),
      ],
    })],
  });

  const file = new Document({
    title: `Quotation ${doc.number} — ${doc.company}`,
    creator: 'TemanTumbuh',
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 22, color: hex(COLORS.text), language: { value: 'id-ID' } },
          paragraph: { spacing: { line: 259, lineRule: LineRuleType.AUTO } },
        },
        heading1: {
          run: { font: 'Calibri', size: 26, bold: true, color: NAVY },
          paragraph: { spacing: { before: 280, after: 120 } },
        },
        title: {
          run: { font: 'Calibri', size: 48, bold: true, color: NAVY },
          paragraph: { spacing: { before: 240, after: 0 } },
        },
      },
    },
    numbering: {
      config: [{
        reference: 'bullets',
        levels: [0, 1, 2, 3].map((level) => ({
          level,
          format: LevelFormat.BULLET,
          text: '•',
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 340 * (level + 1), hanging: 340 } } },
        })),
      }],
    },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1020, bottom: 1020, left: SIDE_MARGIN, right: SIDE_MARGIN, header: 0, footer: 510 },
        },
        titlePage: true,
      },
      // Word only lets content bleed off the paper reliably from the page header.
      headers: { first: new Header({ children: [band, para('', { size: 2 })] }) },
      footers: { default: footer, first: footer },
      children: [
        new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('QUOTATION')] }),
        para(doc.subtitle, { size: 24, color: MUTED }, { spacing: { after: 160 } }),
        infoTable(doc.meta.rows),
        para(doc.addressee, { bold: true }, { spacing: { before: 240, after: 0 } }),
        para(doc.company, {}, { spacing: { after: 160 } }),
        para('Dengan hormat,', {}, { spacing: { after: 120 } }),
        ...doc.body.flatMap(renderBlock),
        ...doc.closing.map((text, i) =>
          para(text, {}, { spacing: { before: i === 0 ? 200 : 0, after: 120 }, keepNext: true })),
        makeTable([half, half], [new TableRow({
          cantSplit: true,
          children: [
            cell(half, [
              para('Konfirmasi & koordinasi:', { size: SMALL, bold: true }),
              new Paragraph({
                children: [new ExternalHyperlink({
                  link: `mailto:${BRAND.email}`,
                  children: [new TextRun({ text: BRAND.email, size: SMALL, color: NAVY, underline: {} })],
                })],
              }),
              para(BRAND.whatsapp, { size: SMALL }),
              para(BRAND.website, { size: SMALL }),
            ], { valign: 'top' }),
            cell(half, [
              para('Hormat kami,', { size: SMALL }),
              para(BRAND.name, { size: SMALL, bold: true, color: NAVY }, { spacing: { after: 900 } }),
              para(BRAND.signer, { size: SMALL, bold: true }),
              para(BRAND.signerRole, { size: SMALL }),
            ], { valign: 'top' }),
          ],
        })], { bordered: false }),
      ],
    }],
  });
  return Packer.toBuffer(file);
}
