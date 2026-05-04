/** @jsxImportSource preact */
import { useEffect, useMemo, useState } from 'preact/hooks';
import NumberField from './NumberField';
import ResultActions from './ResultActions';
import { fmtCurrency } from '~/lib/format';

type Country = 'AL' | 'XK';
type Mode = 'gross-to-net' | 'net-to-gross';

// ── Albania ───────────────────────────────────────────────────────────────────
// Employee: 9.5% pension (shoqëror) + 1.7% health (shëndetësor)
// Employer: 15% pension + 1.7% health
// Pension base (p1) is capped at AL_PENSION_CEILING; health base (p2) = bruto (no cap)
const AL_PENSION_RATE         = 0.095;
const AL_HEALTH_RATE          = 0.017;
const AL_EMPLOYER_PENSION_RATE = 0.15;
const AL_EMPLOYER_HEALTH_RATE  = 0.017;
const AL_PENSION_CEILING      = 186_416; // monthly SSC pension cap (2026)

/**
 * Albanian income tax — Law 29/2023, effective 2026.
 * PIT is applied directly on gross bruto (NOT on bruto minus SSC).
 * Verified against boshti.com reference implementation.
 *
 * | Monthly bruto (ALL) | Rate                            |
 * |---------------------|---------------------------------|
 * | 0 – 50 000          | 0%                              |
 * | 50 001 – 60 000     | 13% on (bruto − 35 000)         |
 * | 60 001 – 200 000    | 13% on (bruto − 30 000)         |
 * | 200 001+            | 22 100 + 23% on (bruto − 200 000) |
 */
function alPit(bruto: number): number {
  if (bruto <= 50_000) return 0;
  if (bruto <= 60_000) return 0.13 * (bruto - 35_000);
  if (bruto <= 200_000) return 0.13 * (bruto - 30_000);
  return 22_100 + 0.23 * (bruto - 200_000);
}

// ── Kosovo ────────────────────────────────────────────────────────────────────
// Employee & employer each contribute 5% pension (KPMST).
// PIT applied on gross. Brackets per month:
//   0% ≤ 250 € · 8% 250–450 € · 10% > 450 €  (Law on PIT, updated 2024/2025)
const XK_PENSION_RATE = 0.05;
/**
 * Kosovo PIT — applied on taxable wage pt = bruto − k1 (employee pension).
 * Brackets (monthly, EUR): 0% ≤ 250 · 8% 250–450 · 10% > 450
 * Verified against boshti.com (bruto=1895.91 → t=151.11, pn=1650.00).
 */
function xkPit(pt: number): number {
  if (pt <= 250) return 0;
  let t = (Math.min(pt, 450) - 250) * 0.08;
  if (pt > 450) t += (pt - 450) * 0.10;
  return t;
}
// Unified result shape — both countries share this type
interface CalcResult {
  gross: number;
  p1: number;         // pension SSC base (AL: capped at AL_PENSION_CEILING; XK: = gross)
  p2: number;         // health SSC base  (AL: = gross; XK: unused)
  empPension: number; empHealth: number;
  erPension: number;  erHealth: number;
  pit: number; net: number; ssc: number;
  pt: number;         // PIT taxable base (AL: = gross; XK: = gross − k1)
}

const calcAL = (g: number): Omit<CalcResult, 'gross'> => {
  g = Math.max(0, g);
  const p1 = Math.min(g, AL_PENSION_CEILING);
  const p2 = g;
  const empPension = p1 * AL_PENSION_RATE;
  const empHealth  = p2 * AL_HEALTH_RATE;
  const erPension  = p1 * AL_EMPLOYER_PENSION_RATE;
  const erHealth   = p2 * AL_EMPLOYER_HEALTH_RATE;
  const pit        = alPit(g);
  return {
    p1, p2, empPension, empHealth, erPension, erHealth,
    pit, ssc: empPension + empHealth,
    pt: g,  // PIT is on full bruto for Albania
    net: g - empPension - empHealth - pit,
  };
};

const calcXK = (g: number): Omit<CalcResult, 'gross'> => {
  g = Math.max(0, g);
  const k1  = g * XK_PENSION_RATE;  // employee pension
  const pt  = g - k1;               // taxable = bruto − k1
  const pit = xkPit(pt);
  return {
    p1: g, p2: g,
    empPension: k1, empHealth: 0,
    erPension: g * XK_PENSION_RATE, erHealth: 0,
    pit, ssc: k1, pt,
    net: pt - pit,
  };
};

function grossFromNet(net: number, country: Country): number {
  if (net <= 0) return 0;
  let lo = net, hi = net * 3 + 1_000;
  const calc = country === 'AL' ? calcAL : calcXK;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (calc(mid).net > net) hi = mid; else lo = mid;
  }
  return (lo + hi) / 2;
}

const STORAGE_KEY = 'kal-pages-v1';
const fmt = (n: number) => n.toLocaleString('sq-AL', { maximumFractionDigits: 0 });
const PRESETS_AL_GROSS = [50000, 80000, 100000, 150000, 200000].map(v => ({ label: fmt(v), value: v }));
const PRESETS_AL_NET   = [40000, 60000, 80000, 100000].map(v => ({ label: fmt(v), value: v }));
const PRESETS_XK_GROSS = [300, 500, 800, 1200, 2000].map(v => ({ label: fmt(v), value: v }));
const PRESETS_XK_NET   = [300, 500, 800, 1200].map(v => ({ label: fmt(v), value: v }));

export default function SalaryCalculator() {
  const [country, setCountry] = useState<Country>('AL');
  const [mode, setMode] = useState<Mode>('gross-to-net');
  const [amount, setAmount] = useState<number>(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (s.country) setCountry(s.country);
      if (s.mode) setMode(s.mode);
      if (typeof s.amount === 'number') setAmount(s.amount);
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ country, mode, amount })); } catch {}
  }, [country, mode, amount]);

  const currency: 'ALL' | 'EUR' = country === 'AL' ? 'ALL' : 'EUR';

  const result = useMemo((): CalcResult => {
    const gross = mode === 'gross-to-net' ? amount : grossFromNet(amount, country);
    return { gross, ...(country === 'AL' ? calcAL(gross) : calcXK(gross)) };
  }, [country, mode, amount]);

  const erTotal = result.gross + result.erPension + result.erHealth;
  const presets =
    country === 'AL'
      ? mode === 'gross-to-net' ? PRESETS_AL_GROSS : PRESETS_AL_NET
      : mode === 'gross-to-net' ? PRESETS_XK_GROSS : PRESETS_XK_NET;

  const headline      = mode === 'gross-to-net' ? result.net : result.gross;
  const headlineLabel = mode === 'gross-to-net' ? 'Paga NETO' : 'Paga BRUTO';
  const shareText     = `${headlineLabel}: ${fmtCurrency(headline, currency)} (Kalkulator.al)`;
  const c             = (n: number) => fmtCurrency(n, currency);

  return (
    <div class="card card-lg p-5 md:p-7 print-card">
      {/* Country toggle */}
      <div class="seg mb-3" role="tablist" aria-label="Shteti">
        <button type="button" class={country === 'AL' ? 'is-active' : ''}
          onClick={() => { setCountry('AL'); setAmount(0); }}>
          <CountryBadge code="AL" /> Shqipëri
        </button>
        <button type="button" class={country === 'XK' ? 'is-active' : ''}
          onClick={() => { setCountry('XK'); setAmount(0); }}>
          <CountryBadge code="XK" /> Kosovë
        </button>
      </div>

      {/* Direction toggle */}
      <div class="seg mb-6" role="tablist" aria-label="Drejtimi">
        <button type="button" class={mode === 'gross-to-net' ? 'is-active' : ''} onClick={() => setMode('gross-to-net')}>Bruto → Neto</button>
        <button type="button" class={mode === 'net-to-gross' ? 'is-active' : ''} onClick={() => setMode('net-to-gross')}>Neto → Bruto</button>
      </div>

      <NumberField
        label={`Paga ${mode === 'gross-to-net' ? 'BRUTO' : 'NETO'} mujore`}
        value={amount}
        onChange={setAmount}
        suffix={currency === 'ALL' ? 'Lek' : '€'}
        decimals={country === 'XK' ? 2 : 0}
        max={country === 'AL' ? 50_000_000 : 500_000}
        presets={presets}
        autoFocus
      />

      {/* Headline result */}
      <div class="result mt-6 pop" aria-live="polite">
        <div class="result-label">{headlineLabel} mujore</div>
        <div class="result-value" style="color:#16a34a">{c(headline)}</div>
      </div>

      {/* ── Breakdown ─────────────────────────────────────────────────── */}
      <div class="mt-5 space-y-3">
        {/* Employee section */}
        <div class="breakdown-section">
          <div class="breakdown-title">Punonjësi</div>
          <div class="breakdown-rows">
            <BreakRow label="Paga Bruto" value={c(result.gross)} />
            {country === 'AL' && result.p1 < result.gross && (
              <BreakRow label="Bazë sig. shoqëror (p1)" value={c(result.p1)} muted />
            )}
            <BreakRow label={country === 'AL' ? 'Sig. Shoqëror (9.5%)' : 'Kontribut Punëmarrësi (5%)'}
              value={`− ${c(result.empPension)}`} negative />
            {country === 'AL' && (
              <BreakRow label="Sig. Shëndetësor (1.7%)" value={`− ${c(result.empHealth)}`} negative />
            )}
            {country === 'XK' && (
              <BreakRow label="Paga që tatohet (pb − k1)" value={c(result.pt)} muted />
            )}
            <BreakRow label="Tatim mbi të ardhurat" value={`− ${c(result.pit)}`} negative />
            <BreakRow label="Paga NETO" value={c(result.net)} total />
          </div>
        </div>

        {/* Employer section */}
        <div class="breakdown-section">
          <div class="breakdown-title">Punëdhënësi</div>
          <div class="breakdown-rows">
            <BreakRow label="Paga Bruto" value={c(result.gross)} />
            <BreakRow label={country === 'AL' ? 'Sig. Shoqëror (15%)' : 'Kontribut Punëdhënësi (5%)'}
              value={`+ ${c(result.erPension)}`} />
            {country === 'AL' && (
              <BreakRow label="Sig. Shëndetësor (1.7%)" value={`+ ${c(result.erHealth)}`} />
            )}
            <BreakRow label="Kosto totale" value={c(erTotal)} total />
          </div>
        </div>
      </div>

      <ResultActions text={shareText} shareTitle="Llogaritja e pagës" />

      <p class="mt-4 text-xs text-[var(--color-muted)] leading-relaxed">
        Bazuar në kuadrin ligjor në fuqi për <strong class="text-[var(--color-ink-soft)]">{country === 'AL' ? 'Shqipërinë (Ligji 29/2023)' : 'Kosovën'}</strong>.
        Llogaritja bëhet në pajisjen tënde — asgjë nuk ruhet në server.
      </p>
    </div>
  );
}

function CountryBadge({ code }: { code: string }) {
  const cc = code.toLowerCase();
  return (
    <img
      src={`https://flagcdn.com/w20/${cc}.png`}
      srcSet={`https://flagcdn.com/w40/${cc}.png 2x`}
      width="20"
      height="15"
      alt={code}
      loading="lazy"
      decoding="async"
      class="rounded-sm inline-block align-middle"
    />
  );
}

function BreakRow({ label, value, negative = false, total = false, muted = false }: {
  label: string; value: string; negative?: boolean; total?: boolean; muted?: boolean;
}) {
  return (
    <div class={`break-row ${negative ? 'break-row--neg' : ''} ${total ? 'break-row--total' : ''} ${muted ? 'break-row--muted' : ''}`}>
      <span class="break-row-label">{label}</span>
      <span class="break-row-value">{value}</span>
    </div>
  );
}

