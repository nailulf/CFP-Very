import 'server-only';
import path from 'node:path';
import {
  Document, Font, Image, Link, Page, StyleSheet, Text, View, renderToBuffer,
} from '@react-pdf/renderer';
import { FONT_DIR, LOGO_PATH, LOGO_RATIO } from './assets';
import {
  BRAND, COLORS, buildDocument, parseBold, type Align, type Block, type Line, type TableBlock,
} from './document';
import type { QuotationData } from './schema';

const font = (file: string) => path.join(FONT_DIR, `Carlito-${file}.ttf`);
Font.register({
  family: 'Carlito',
  fonts: [
    { src: font('Regular') },
    { src: font('Bold'), fontWeight: 'bold' },
    { src: font('Italic'), fontStyle: 'italic' },
    { src: font('BoldItalic'), fontWeight: 'bold', fontStyle: 'italic' },
  ],
});
// Indonesian words must not be broken with English hyphenation rules.
Font.registerHyphenationCallback((word) => [word]);

const CM = 28.35;
const LABEL_WIDTH = '24.7%';
const border = `0.75pt solid ${COLORS.line}`;

/** A row or group longer than this (about half a page) may split across pages. */
const KEEP_TOGETHER_LINES = 25;

const s = StyleSheet.create({
  page: {
    fontFamily: 'Carlito', fontSize: 11, color: COLORS.text,
    paddingHorizontal: 2 * CM, paddingTop: 1.8 * CM, paddingBottom: 2.2 * CM,
  },
  header: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.navy,
    // Cancels the page padding so the band reaches the paper's edges.
    marginTop: -1.8 * CM, marginHorizontal: -2 * CM,
    paddingVertical: 18, paddingHorizontal: 2 * CM,
  },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.navy, marginTop: 16 },
  subtitle: { fontSize: 12, color: COLORS.muted, marginBottom: 8 },
  heading: { fontSize: 13, fontWeight: 'bold', color: COLORS.navy, marginTop: 14, marginBottom: 6 },
  subheading: { fontWeight: 'bold', marginTop: 8, marginBottom: 3 },
  paragraph: { marginBottom: 6 },
  note: { fontSize: 10, fontStyle: 'italic', color: COLORS.muted, marginTop: 4 },
  box: { borderTop: border, borderLeft: border, fontSize: 10.5 },
  row: { flexDirection: 'row' },
  cell: { borderRight: border, borderBottom: border, paddingVertical: 3.5, paddingHorizontal: 6 },
  footer: {
    position: 'absolute', bottom: 0.9 * CM, left: 2 * CM, right: 2 * CM,
    flexDirection: 'row', justifyContent: 'space-between', fontSize: 9, color: COLORS.muted,
  },
});

function Rich({ text }: { text: string }) {
  return (
    <>
      {parseBold(text).map((run, i) => (
        <Text key={i} style={run.bold ? { fontWeight: 'bold' } : {}}>{run.text}</Text>
      ))}
    </>
  );
}

function LineView({ line, align = 'left', gap = 0 }: { line: Line; align?: Align; gap?: number }) {
  if (!line.marker) {
    return (
      <Text style={{ textAlign: align, marginLeft: (line.level ?? 0) * 14, marginBottom: gap }}>
        <Rich text={line.text} />
      </Text>
    );
  }
  return (
    <View wrap={false} style={{ flexDirection: 'row', marginLeft: (line.level ?? 0) * 14, marginBottom: gap }}>
      <Text style={{ width: 16 }}>{line.marker}</Text>
      <Text style={{ flex: 1 }}><Rich text={line.text} /></Text>
    </View>
  );
}

function Info({ rows }: { rows: { label: string; lines: Line[] }[] }) {
  return (
    <View style={s.box}>
      {rows.map((row, i) => (
        <View key={i} style={s.row} wrap={row.lines.length > KEEP_TOGETHER_LINES}>
          <View style={[s.cell, { width: LABEL_WIDTH, backgroundColor: COLORS.pale, justifyContent: 'center' }]}>
            <Text style={{ fontWeight: 'bold', color: COLORS.navy }}>{row.label}</Text>
          </View>
          <View style={[s.cell, { flex: 1, justifyContent: 'center' }]}>
            {row.lines.map((line, j) => <LineView key={j} line={line} />)}
          </View>
        </View>
      ))}
    </View>
  );
}

function Table({ block }: { block: TableBlock }) {
  const { columns, rows, footer } = block;
  const pct = (n: number) => `${n * 100}%`;
  const navy = footer.tone === 'navy';
  // Where each footer cell starts, counting the columns spanned before it.
  const starts = footer.cells.map((_, i) =>
    footer.cells.slice(0, i).reduce((sum, c) => sum + (c.span ?? 1), 0));
  return (
    <View style={s.box}>
      <View style={[s.row, { backgroundColor: COLORS.navy }]} wrap={false}>
        {columns.map((col, i) => (
          <View key={i} style={[s.cell, { width: pct(col.width) }]}>
            <Text style={{ fontWeight: 'bold', color: COLORS.white, textAlign: col.align }}>{col.label}</Text>
          </View>
        ))}
      </View>
      {rows.map((row, r) => (
        <View key={r} style={s.row} wrap={row.some((lines) => lines.length > KEEP_TOGETHER_LINES)}>
          {row.map((lines, c) => (
            <View
              key={c}
              style={[s.cell, {
                width: pct(columns[c].width),
                justifyContent: block.valign === 'top' ? 'flex-start' : 'center',
              }]}
            >
              {lines.map((line, i) => <LineView key={i} line={line} align={columns[c].align} />)}
            </View>
          ))}
        </View>
      ))}
      <View style={[s.row, { backgroundColor: navy ? COLORS.navy : COLORS.pale }]} wrap={false}>
        {footer.cells.map((cell, i) => {
          const span = columns.slice(starts[i], starts[i] + (cell.span ?? 1));
          return (
            <View key={i} style={[s.cell, { width: pct(span.reduce((sum, c) => sum + c.width, 0)) }]}>
              <Text style={{ fontWeight: 'bold', color: navy ? COLORS.white : COLORS.navy, textAlign: cell.align }}>
                {cell.text}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'heading': return <Text style={s.heading}>{block.text}</Text>;
    case 'subheading': return <Text style={s.subheading}>{block.text}</Text>;
    case 'paragraph': return <Text style={s.paragraph}><Rich text={block.text} /></Text>;
    case 'note': return <Text style={s.note}><Rich text={block.text} /></Text>;
    case 'info': return <Info rows={block.rows} />;
    case 'table': return <Table block={block} />;
    case 'list':
      return <View>{block.lines.map((line, i) => <LineView key={i} line={line} gap={3} />)}</View>;
    case 'bank':
      return (
        <View wrap={false} style={{ backgroundColor: COLORS.pale, border, paddingVertical: 5, paddingHorizontal: 6 }}>
          <Text style={{ fontSize: 13, fontWeight: 'bold', color: COLORS.navy }}>{block.bank}  {block.number}</Text>
          {block.holder ? <Text style={{ fontSize: 10.5 }}>a.n. {block.holder}</Text> : null}
        </View>
      );
  }
}

/** Rough printed height in lines, used only to decide what must stay on one page. */
function estimateLines(block: Block): number {
  const size = (lines: Line[], perLine: number) =>
    lines.reduce((sum, l) => sum + Math.ceil(l.text.length / perLine), 0);
  switch (block.type) {
    case 'info': return block.rows.reduce((sum, r) => sum + size(r.lines, 70) + 0.5, 0);
    case 'table':
      return 3 + block.rows.reduce((sum, r) => sum + Math.max(...r.map((c, i) =>
        size(c, Math.max(8, 95 * block.columns[i].width)))) + 0.5, 0);
    case 'list': return size(block.lines, 95);
    default: return 2;
  }
}

/**
 * Joins each heading to what follows it so a heading never ends a page alone.
 * Lists contribute only their first line; the rest may flow onto the next page.
 */
function groupBlocks(blocks: Block[]): Block[][] {
  const groups: Block[][] = [];
  let open = false;
  const flat = blocks.flatMap((b): Block[] =>
    b.type === 'list' ? b.lines.map((line) => ({ type: 'list', lines: [line] })) : [b]);
  for (const block of flat) {
    if (open) groups[groups.length - 1].push(block);
    else groups.push([block]);
    open = block.type === 'heading' || block.type === 'subheading';
  }
  return groups;
}

function BlockGroup({ blocks }: { blocks: Block[] }) {
  const lines = blocks.reduce((sum, b) => sum + estimateLines(b), 0);
  if (lines <= KEEP_TOGETHER_LINES) {
    return <View wrap={false}>{blocks.map((b, i) => <BlockView key={i} block={b} />)}</View>;
  }
  return (
    <>
      {blocks.map((b, i) => (
        <View key={i} minPresenceAhead={i < blocks.length - 1 ? 90 : undefined}>
          <BlockView block={b} />
        </View>
      ))}
    </>
  );
}

function QuotationPdf({ data }: { data: QuotationData }) {
  const doc = buildDocument(data);
  return (
    <Document title={`Quotation ${doc.number} — ${doc.company}`} author="TemanTumbuh" language="id">
      <Page size="A4" style={s.page}>
        <View style={s.header}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- PDF image, not an <img> */}
          <Image src={LOGO_PATH} style={{ height: 38, width: 38 * LOGO_RATIO, marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: 'bold', color: COLORS.white }}>{BRAND.name}</Text>
            <Text style={{ fontSize: 10.5, color: COLORS.mint }}>{BRAND.tagline}</Text>
          </View>
          <View style={{ fontSize: 10, color: COLORS.white, alignItems: 'flex-end' }}>
            <Text>{BRAND.website}</Text>
            <Text>{BRAND.email}</Text>
            <Text>{BRAND.instagram}</Text>
          </View>
        </View>

        <Text style={s.title}>QUOTATION</Text>
        <Text style={s.subtitle}>{doc.subtitle}</Text>
        <Info rows={doc.meta.rows} />

        <Text style={{ fontWeight: 'bold', marginTop: 12 }}>{doc.addressee}</Text>
        <Text style={{ marginBottom: 8 }}>{doc.company}</Text>
        <Text style={s.paragraph}>Dengan hormat,</Text>

        {groupBlocks(doc.body).map((blocks, i) => <BlockGroup key={i} blocks={blocks} />)}

        <View wrap={false} style={{ marginTop: 10 }}>
          {doc.closing.map((text, i) => <Text key={i} style={s.paragraph}><Rich text={text} /></Text>)}
          <View style={{ flexDirection: 'row', fontSize: 10.5, marginTop: 6 }}>
            <View style={{ width: '50%' }}>
              <Text style={{ fontWeight: 'bold' }}>Konfirmasi & koordinasi:</Text>
              <Link src={`mailto:${BRAND.email}`} style={{ color: COLORS.navy }}>{BRAND.email}</Link>
              <Text>{BRAND.whatsapp}</Text>
              <Text>{BRAND.website}</Text>
            </View>
            <View style={{ width: '50%' }}>
              <Text>Hormat kami,</Text>
              <Text style={{ fontWeight: 'bold', color: COLORS.navy, marginBottom: 48 }}>{BRAND.name}</Text>
              <Text style={{ fontWeight: 'bold' }}>{BRAND.signer}</Text>
              <Text>{BRAND.signerRole}</Text>
            </View>
          </View>
        </View>

        <View style={s.footer} fixed>
          <Text>{BRAND.footer}  ·  {doc.number}</Text>
          <Text render={({ pageNumber }) => String(pageNumber)} />
        </View>
      </Page>
    </Document>
  );
}

export function renderQuotationPdf(data: QuotationData): Promise<Buffer> {
  return renderToBuffer(<QuotationPdf data={data} />);
}
