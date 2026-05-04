/** @jsxImportSource preact */
import { useRef, useState } from 'preact/hooks';
import Icon from './Icon';

interface Props {
  text: string;
  shareTitle?: string;
  shareUrl?: string;
}

export default function ResultActions({ text, shareTitle = 'Rezultati', shareUrl }: Props) {
  const [copied, setCopied] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const share = async () => {
    const url = shareUrl ?? (typeof location !== 'undefined' ? location.href : '');
    if ((navigator as any).share) {
      try { await (navigator as any).share({ title: shareTitle, text, url }); return; } catch {}
    }
    copy();
  };

  const printPdf = () => {
    const card = anchorRef.current?.closest('.print-card') as HTMLElement | null;
    if (!card) { window.print(); return; }

    const pageTitle = document.querySelector('h1')?.textContent?.trim() ?? shareTitle;
    const date = new Date().toLocaleDateString('sq-AL', { year: 'numeric', month: 'long', day: 'numeric' });

    // Main result
    const resultLabel = card.querySelector('.result-label')?.textContent?.trim() ?? '';
    const resultValue = card.querySelector('.result-value')?.textContent?.trim() ?? '';

    // Breakdown sections (SalaryCalculator, PensionCalculator)
    type Row = { label: string; value: string; cls: string };
    type Section = { title: string; rows: Row[] };
    const sections: Section[] = [];
    card.querySelectorAll('.breakdown-section').forEach((sec) => {
      const title = sec.querySelector('.breakdown-title')?.textContent?.trim() ?? '';
      const rows: Row[] = [];
      sec.querySelectorAll('.break-row').forEach((row) => {
        rows.push({
          label: row.querySelector('.break-row-label')?.textContent?.trim() ?? '',
          value: row.querySelector('.break-row-value')?.textContent?.trim() ?? '',
          cls: row.classList.contains('break-row--total') ? 'total'
             : row.classList.contains('break-row--neg')   ? 'neg'
             : row.classList.contains('break-row--muted') ? 'muted' : '',
        });
      });
      if (rows.length) sections.push({ title, rows });
    });

    // Stat grid (VatCalculator, LoanCalculator)
    const stats: { label: string; value: string; neg: boolean }[] = [];
    card.querySelectorAll('.stat').forEach((stat) => {
      const label = stat.querySelector('dt')?.textContent?.trim() ?? '';
      const value = stat.querySelector('dd')?.textContent?.trim() ?? '';
      if (label && value) stats.push({ label, value, neg: stat.classList.contains('stat--negative') });
    });

    const rowHtml = (r: Row) =>
      `<tr class="${r.cls}"><td class="lbl">${r.label}</td><td class="val">${r.value}</td></tr>`;

    const sectionsHtml = sections.map((s) => `
      <div class="section">
        <div class="section-title">${s.title}</div>
        <table><tbody>${s.rows.map(rowHtml).join('')}</tbody></table>
      </div>`).join('');

    const statsHtml = stats.length ? `
      <div class="section">
        <table><tbody>
          ${stats.map((s) => `<tr class="${s.neg ? 'neg' : ''}"><td class="lbl">${s.label}</td><td class="val">${s.value}</td></tr>`).join('')}
        </tbody></table>
      </div>` : '';

    const html = `<!DOCTYPE html>
<html lang="sq">
<head>
<meta charset="utf-8">
<title>${pageTitle} — Kalkulator.al</title>
<style>
  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
  @page {
    margin: 18mm 16mm 14mm;
    @bottom-left { content: none; }
    @bottom-center { content: none; }
    @bottom-right { content: none; }
    @top-left { content: none; }
    @top-center { content: none; }
    @top-right { content: none; }
  }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
    font-size: 10.5pt; color: #0f172a; background: white;
  }
  /* ── Header ── */
  .header {
    display: flex; justify-content: space-between; align-items: flex-end;
    padding-bottom: 10px; margin-bottom: 18px;
    border-bottom: 2px solid #0f172a;
  }
  .header-brand { font-size: 18pt; font-weight: 800; letter-spacing: -0.02em; }
  .header-brand span { color: #c8102e; }
  .header-meta { text-align: right; font-size: 8.5pt; color: #64748b; line-height: 1.6; }
  /* ── Result box ── */
  .result-box {
    background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;
    padding: 12px 16px; margin-bottom: 18px;
    display: flex; align-items: baseline; gap: 16px;
  }
  .result-box-label {
    font-size: 7.5pt; font-weight: 700; letter-spacing: 0.08em;
    text-transform: uppercase; color: #64748b; white-space: nowrap;
  }
  .result-box-value {
    font-size: 20pt; font-weight: 800; color: #16a34a;
    letter-spacing: -0.02em; font-variant-numeric: tabular-nums;
  }
  /* ── Sections / tables ── */
  .section { margin-bottom: 14px; }
  .section-title {
    font-size: 7pt; font-weight: 700; letter-spacing: 0.1em;
    text-transform: uppercase; color: #64748b;
    background: #f1f5f9; padding: 5px 12px;
    border: 1px solid #e2e8f0; border-bottom: none;
    border-radius: 6px 6px 0 0;
  }
  table { width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 0 0 6px 6px; }
  tr { border-bottom: 1px solid #f1f5f9; }
  tr:last-child { border-bottom: none; }
  td { padding: 6px 12px; font-size: 10pt; vertical-align: middle; }
  td.val { text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
  tr.total { background: #f8fafc; border-top: 1.5px solid #e2e8f0 !important; }
  tr.total td.lbl { font-weight: 700; }
  tr.total td.val { color: #16a34a; font-size: 10.5pt; }
  tr.neg td.val { color: #dc2626; }
  tr.muted td { font-size: 9pt; color: #94a3b8; }
  /* ── Footer ── */
  .footer {
    margin-top: 22px; padding-top: 9px;
    border-top: 1px solid #e2e8f0;
    font-size: 7.5pt; color: #94a3b8;
    display: flex; justify-content: space-between;
  }
</style>
</head>
<body>
  <div class="header">
    <div class="header-brand">Kalkulator<span>.al</span></div>
    <div class="header-meta">${pageTitle}<br>${date}</div>
  </div>

  ${resultValue ? `<div class="result-box">
    <div class="result-box-label">${resultLabel}</div>
    <div class="result-box-value">${resultValue}</div>
  </div>` : ''}

  ${sectionsHtml}
  ${statsHtml}

  <div class="footer">
    <span>kalkulator.al</span>
    <span>Llogaritjet janë informative dhe nuk zëvendësojnë këshillim profesional.</span>
  </div>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=820,height=640');
    if (!win) { window.print(); return; }
    win.document.write(html);
    win.document.close();
    // Replace about:blank with a real URL so Chrome doesn't show it in the footer
    try { win.history.replaceState({}, '', location.href); } catch {}
    win.focus();
    // Give browser time to render fonts before triggering print dialog
    setTimeout(() => { win.print(); }, 400);
  };

  return (
    <div ref={anchorRef} class="grid grid-cols-3 gap-2 mt-5 print:hidden">
      <button type="button" onClick={copy} class="btn-ghost" aria-label="Kopjo rezultatin">
        <Icon name={copied ? 'check' : 'copy'} size={16} />
        <span>{copied ? 'U kopjua' : 'Kopjo'}</span>
      </button>
      <button type="button" onClick={share} class="btn-ghost" aria-label="Ndaj rezultatin">
        <Icon name="share" size={16} />
        <span>Ndaj</span>
      </button>
      <button type="button" onClick={printPdf} class="btn-ghost" aria-label="Printo si PDF">
        <Icon name="printer" size={16} />
        <span>Printo</span>
      </button>
    </div>
  );
}
