import Image from 'next/image';
import {
  BRAND, buildDocument, parseBold, type Block, type Line, type TableBlock,
} from '@/lib/quotation/document';
import type { QuotationData } from '@/lib/quotation/schema';

const cellClass = 'border border-[#E0EBF5] px-2 py-1.5';
const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' };

function Rich({ text }: { text: string }) {
  return (
    <>
      {parseBold(text).map((run, i) =>
        run.bold ? <strong key={i}>{run.text}</strong> : <span key={i}>{run.text}</span>,
      )}
    </>
  );
}

function Lines({ lines, className = '' }: { lines: Line[]; className?: string }) {
  return (
    <>
      {lines.map((line, i) => (
        <div key={i} className={`flex ${className}`} style={{ marginLeft: (line.level ?? 0) * 16 }}>
          {line.marker && <span className="w-5 shrink-0">{line.marker}</span>}
          <span className="min-w-0 flex-1 break-words"><Rich text={line.text} /></span>
        </div>
      ))}
    </>
  );
}

function Info({ rows }: { rows: { label: string; lines: Line[] }[] }) {
  return (
    <table className="w-full border-collapse text-[13px]">
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            <th scope="row" className={`${cellClass} w-1/4 bg-[#F0F7FA] text-left font-bold text-[#153A56]`}>{row.label}</th>
            <td className={cellClass}><Lines lines={row.lines} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Grid({ block }: { block: TableBlock }) {
  const navy = block.footer.tone === 'navy';
  return (
    <table className="w-full table-fixed border-collapse text-[13px]">
      <thead>
        <tr className="bg-[#153A56] text-white">
          {block.columns.map((col, i) => (
            <th key={i} style={{ width: `${col.width * 100}%` }} className={`${cellClass} ${ALIGN[col.align]}`}>{col.label}</th>
          ))}
        </tr>
      </thead>
      <tbody className={block.valign === 'top' ? 'align-top' : 'align-middle'}>
        {block.rows.map((row, r) => (
          <tr key={r}>
            {row.map((lines, c) => (
              <td key={c} className={`${cellClass} ${ALIGN[block.columns[c].align]}`}><Lines lines={lines} /></td>
            ))}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className={navy ? 'bg-[#153A56] text-white' : 'bg-[#F0F7FA] text-[#153A56]'}>
          {block.footer.cells.map((cell, i) => (
            <td key={i} colSpan={cell.span} className={`${cellClass} font-bold ${ALIGN[cell.align]}`}>{cell.text}</td>
          ))}
        </tr>
      </tfoot>
    </table>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'heading': return <h3 className="mb-2 mt-6 text-base font-bold text-[#153A56]">{block.text}</h3>;
    case 'subheading': return <p className="mb-1 mt-4 font-bold">{block.text}</p>;
    case 'paragraph': return <p className="mb-2"><Rich text={block.text} /></p>;
    case 'note': return <p className="mt-1.5 text-xs italic text-[#666666]"><Rich text={block.text} /></p>;
    case 'info': return <Info rows={block.rows} />;
    case 'table': return <Grid block={block} />;
    case 'list': return <Lines lines={block.lines} className="mb-1" />;
    case 'bank':
      return (
        <div className="border border-[#E0EBF5] bg-[#F0F7FA] px-2 py-2">
          <p className="text-base font-bold text-[#153A56]">{block.bank} {block.number}</p>
          {block.holder && <p className="text-[13px]">a.n. {block.holder}</p>}
        </div>
      );
  }
}

/** On-screen version of the document. Page breaks only exist in the downloaded files. */
export function QuotationPreview({ data }: { data: QuotationData }) {
  const doc = buildDocument(data);
  return (
    <article className="bg-white p-5 text-sm leading-relaxed text-[#1A1918] sm:p-8">
      <header className="flex items-center gap-3 bg-[#153A56] px-3 py-2 text-white">
        <Image src="/images/quotation-logo.png" alt="" width={255} height={300} className="h-12 w-auto" />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold leading-tight">{BRAND.name}</p>
          <p className="text-xs text-[#8AD6C1]">{BRAND.tagline}</p>
        </div>
        <div className="hidden text-right text-[11px] leading-snug sm:block">
          <p>{BRAND.website}</p>
          <p>{BRAND.email}</p>
          <p>{BRAND.instagram}</p>
        </div>
      </header>
      <h2 className="mt-5 text-[32px] font-extrabold leading-tight text-[#153A56]">QUOTATION</h2>
      <p className="mb-3 text-[15px] text-[#666666]">{doc.subtitle}</p>
      <Info rows={doc.meta.rows} />
      <p className="mt-4 font-bold">{doc.addressee}</p>
      <p className="mb-3">{doc.company}</p>
      <p className="mb-2">Dengan hormat,</p>
      {doc.body.map((block, i) => <BlockView key={i} block={block} />)}
      <div className="mt-5">
        {doc.closing.map((text, i) => <p key={i} className="mb-2"><Rich text={text} /></p>)}
      </div>
      <footer className="mt-4 grid grid-cols-2 gap-4 text-[13px]">
        <div className="min-w-0 break-words">
          <p className="font-bold">Konfirmasi &amp; koordinasi:</p>
          <p className="text-[#153A56] underline">{BRAND.email}</p>
          <p>{BRAND.whatsapp}</p>
          <p>{BRAND.website}</p>
        </div>
        <div>
          <p>Hormat kami,</p>
          <p className="mb-16 font-bold text-[#153A56]">{BRAND.name}</p>
          <p className="font-bold">{BRAND.signer}</p>
          <p>{BRAND.signerRole}</p>
        </div>
      </footer>
    </article>
  );
}
