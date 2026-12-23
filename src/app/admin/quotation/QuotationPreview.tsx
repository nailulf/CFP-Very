import type { CSSProperties } from 'react';
import { Carlito } from 'next/font/google';
import Image from 'next/image';
import {
  BRAND, COLORS, buildDocument, parseBold, type Align, type Block, type Line, type TableBlock,
} from '@/lib/quotation/document';
import type { QuotationData } from '@/lib/quotation/schema';

// The typeface of the PDF, so lines wrap here as they do in the file.
const carlito = Carlito({
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  preload: false,
});

/**
 * A length in printed points. The paper is a container 595.28pt (A4) wide, so
 * everything scales with it and keeps the proportions of the PDF. Sizes below
 * mirror src/lib/quotation/pdf.tsx.
 */
const pt = (n: number) => `calc(${n} * 100cqw / 595.28)`;
const CM = 28.35;
const border = `max(1px, ${pt(0.75)}) solid ${COLORS.line}`;
const cell: CSSProperties = { border, padding: `${pt(3.5)} ${pt(6)}` };
const table: CSSProperties = {
  width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse', fontSize: pt(10.5),
};

function Rich({ text }: { text: string }) {
  return (
    <>
      {parseBold(text).map((run, i) =>
        run.bold ? <strong key={i}>{run.text}</strong> : <span key={i}>{run.text}</span>,
      )}
    </>
  );
}

function Lines({ lines, align = 'left', gap = 0 }: { lines: Line[]; align?: Align; gap?: number }) {
  return (
    <>
      {lines.map((line, i) => (
        <div
          key={i}
          style={{ display: 'flex', marginLeft: pt((line.level ?? 0) * 14), marginBottom: pt(gap), textAlign: align }}
        >
          {line.marker && <span style={{ width: pt(16), flexShrink: 0 }}>{line.marker}</span>}
          <span className="min-w-0 flex-1 break-words"><Rich text={line.text} /></span>
        </div>
      ))}
    </>
  );
}

function Info({ rows }: { rows: { label: string; lines: Line[] }[] }) {
  return (
    <table style={table}>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            <th scope="row" style={{ ...cell, width: '24.7%', textAlign: 'left', background: COLORS.pale, color: COLORS.navy }}>
              {row.label}
            </th>
            <td style={cell}><Lines lines={row.lines} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Grid({ block }: { block: TableBlock }) {
  const navy = block.footer.tone === 'navy';
  return (
    <table style={table}>
      <thead>
        <tr style={{ background: COLORS.navy, color: COLORS.white }}>
          {block.columns.map((col, i) => (
            <th key={i} style={{ ...cell, width: `${col.width * 100}%`, textAlign: col.align }}>{col.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {block.rows.map((row, r) => (
          <tr key={r} style={{ verticalAlign: block.valign === 'top' ? 'top' : 'middle' }}>
            {row.map((lines, c) => (
              <td key={c} style={cell}><Lines lines={lines} align={block.columns[c].align} /></td>
            ))}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr style={{ background: navy ? COLORS.navy : COLORS.pale, color: navy ? COLORS.white : COLORS.navy }}>
          {block.footer.cells.map((c, i) => (
            <td key={i} colSpan={c.span} style={{ ...cell, fontWeight: 700, textAlign: c.align }}>{c.text}</td>
          ))}
        </tr>
      </tfoot>
    </table>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'heading':
      return (
        <h3 style={{ fontSize: pt(13), fontWeight: 700, color: COLORS.navy, margin: `${pt(14)} 0 ${pt(6)}` }}>
          {block.text}
        </h3>
      );
    case 'subheading': return <p style={{ fontWeight: 700, margin: `${pt(8)} 0 ${pt(3)}` }}>{block.text}</p>;
    case 'paragraph': return <p style={{ marginBottom: pt(6) }}><Rich text={block.text} /></p>;
    case 'note':
      return (
        <p style={{ fontSize: pt(10), fontStyle: 'italic', color: COLORS.muted, marginTop: pt(4) }}>
          <Rich text={block.text} />
        </p>
      );
    case 'info': return <Info rows={block.rows} />;
    case 'table': return <Grid block={block} />;
    case 'list': return <Lines lines={block.lines} gap={3} />;
    case 'bank':
      return (
        <div style={{ border, background: COLORS.pale, padding: `${pt(5)} ${pt(6)}` }}>
          <p style={{ fontSize: pt(13), fontWeight: 700, color: COLORS.navy }}>{block.bank} {block.number}</p>
          {block.holder && <p style={{ fontSize: pt(10.5) }}>a.n. {block.holder}</p>}
        </div>
      );
  }
}

/** The printed document at reduced scale. Page breaks only exist in the downloaded files. */
export function QuotationPreview({ data }: { data: QuotationData }) {
  const doc = buildDocument(data);
  const margin = pt(2 * CM);
  return (
    <div style={{ containerType: 'inline-size' }}>
      <article
        className={carlito.className}
        style={{ background: COLORS.white, color: COLORS.text, fontSize: pt(11), lineHeight: 'normal' }}
      >
        <header
          style={{
            display: 'flex', alignItems: 'center', background: COLORS.navy, color: COLORS.white,
            padding: `${pt(18)} ${margin}`,
          }}
        >
          <Image
            src="/images/quotation-logo.png" alt="" width={255} height={300}
            style={{ height: pt(38), width: 'auto', marginRight: pt(12) }}
          />
          <div className="flex-1">
            <p style={{ fontSize: pt(17), fontWeight: 700 }}>{BRAND.name}</p>
            <p style={{ fontSize: pt(10.5), color: COLORS.mint }}>{BRAND.tagline}</p>
          </div>
          <div style={{ fontSize: pt(10), textAlign: 'right' }}>
            <p>{BRAND.website}</p>
            <p>{BRAND.email}</p>
            <p>{BRAND.instagram}</p>
          </div>
        </header>
        <div style={{ padding: `${pt(16)} ${margin} ${pt(1.8 * CM)}` }}>
          <h2 style={{ fontSize: pt(24), fontWeight: 700, color: COLORS.navy }}>QUOTATION</h2>
          <p style={{ fontSize: pt(12), color: COLORS.muted, marginBottom: pt(8) }}>{doc.subtitle}</p>
          <Info rows={doc.meta.rows} />
          <p style={{ fontWeight: 700, marginTop: pt(12) }}>{doc.addressee}</p>
          <p style={{ marginBottom: pt(8) }}>{doc.company}</p>
          <p style={{ marginBottom: pt(6) }}>Dengan hormat,</p>
          {doc.body.map((block, i) => <BlockView key={i} block={block} />)}
          <div style={{ marginTop: pt(10) }}>
            {doc.closing.map((text, i) => <p key={i} style={{ marginBottom: pt(6) }}><Rich text={text} /></p>)}
          </div>
          <footer style={{ display: 'flex', fontSize: pt(10.5), marginTop: pt(6) }}>
            <div className="w-1/2">
              <p style={{ fontWeight: 700 }}>Konfirmasi &amp; koordinasi:</p>
              <p style={{ color: COLORS.navy, textDecoration: 'underline' }}>{BRAND.email}</p>
              <p>{BRAND.whatsapp}</p>
              <p>{BRAND.website}</p>
            </div>
            <div className="w-1/2">
              <p>Hormat kami,</p>
              <p style={{ fontWeight: 700, color: COLORS.navy, marginBottom: pt(48) }}>{BRAND.name}</p>
              <p style={{ fontWeight: 700 }}>{BRAND.signer}</p>
              <p>{BRAND.signerRole}</p>
            </div>
          </footer>
        </div>
      </article>
    </div>
  );
}
