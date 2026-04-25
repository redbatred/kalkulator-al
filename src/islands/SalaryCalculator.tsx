/** @jsxImportSource preact */
import { useEffect, useMemo, useState } from 'preact/hooks';
import NumberField from './NumberField';
import ResultActions from './ResultActions';
import { fmtCurrency } from '~/lib/format';

type Country = 'AL' | 'XK';
type Mode = 'gross-to-net' | 'net-to-gross';

function alPit(g: number): number {
  g = Math.max(0, g);
  if (g <= 50_000) return 0;
  if (g <= 60_000) return (g - 50_000) * 0.13;
  return 0.13 * 25_000 + (g - 60_000) * 0.23;
}
const AL_EMPLOYEE_RATE = 0.112;
const XK_PENSION_RATE = 0.05;
function xkPit(g: number): number {
  if (g <= 80) return 0;
  let t = (Math.min(g, 250) - 80) * 0.04;
  if (g > 250) t += (Math.min(g, 450) - 250) * 0.08;
  if (g > 450) t += (g - 450) * 0.10;
  return t;
}
const calcAL = (g: number) => ({ ssc: g * AL_EMPLOYEE_RATE, pit: alPit(g), net: g - g * AL_EMPLOYEE_RATE - alPit(g) });
const calcXK = (g: number) => ({ ssc: g * XK_PENSION_RATE, pit: xkPit(g), net: g - g * XK_PENSION_RATE - xkPit(g) });
function grossFromNet(net: number, country: Country) {
  let lo = net, hi = net * 3 + 1000;
  const calc = country === 'AL' ? calcAL : calcXK;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (calc(mid).net > net) hi = mid; else lo = mid;
  }
  return (lo + hi) / 2;
}

const STORAGE_KEY = 'kal-pages-v1';
const fmt = (n: number) => n.toLocaleString('sq-AL', { maximumFractionDigits: 0 });
const PRESETS_AL_GROSS = [50000, 80000, 100000, 150000, 200000].map(v => ({ label: fmt(v), value: v }));
const PRESETS_AL_NET = [40000, 60000, 80000, 100000].map(v => ({ label: fmt(v), value: v }));
const PRESETS_XK_GROSS = [300, 500, 800, 1200, 2000].map(v => ({ label: fmt(v), value: v }));
const PRESETS_XK_NET = [300, 500, 800, 1200].map(v => ({ label: fmt(v), value: v }));

export default function SalaryCalculator() {
  const [country, setCountry] = useState<Country>('AL');
  const [mode, setMode] = useState<Mode>('gross-to-net');
  const [amount, setAmount] = useState<number>(80000);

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

  const result = useMemo(() => {
    const calc = country === 'AL' ? calcAL : calcXK;
    const gross = mode === 'gross-to-net' ? amount : grossFromNet(amount, country);
    return { gross, ...calc(gross) };
  }, [country, mode, amount]);

  const employerCost = country === 'AL' ? result.gross * 1.167 : result.gross * 1.05;
  const presets =
    country === 'AL'
      ? mode === 'gross-to-net' ? PRESETS_AL_GROSS : PRESETS_AL_NET
      : mode === 'gross-to-net' ? PRESETS_XK_GROSS : PRESETS_XK_NET;

  const headline = mode === 'gross-to-net' ? result.net : result.gross;
  const headlineLabel = mode === 'gross-to-net' ? 'Paga NETO' : 'Paga BRUTO';
  const shareText = `${headlineLabel}: ${fmtCurrency(headline, currency)} (Kalkulator.al)`;

  return (
    <div class="card card-lg p-5 md:p-7 print-card">
      <div class="seg mb-3" role="tablist" aria-label="Shteti">
        <button type="button" class={country === 'AL' ? 'is-active' : ''}
          onClick={() => { setCountry('AL'); setAmount(mode === 'gross-to-net' ? 80000 : 60000); }}>
          <CountryBadge code="AL" /> Shqipëri
        </button>
        <button type="button" class={country === 'XK' ? 'is-active' : ''}
          onClick={() => { setCountry('XK'); setAmount(mode === 'gross-to-net' ? 600 : 500); }}>
          <CountryBadge code="XK" /> Kosovë
        </button>
      </div>

      <div class="seg mb-6" role="tablist" aria-label="Drejtimi">
        <button type="button" class={mode === 'gross-to-net' ? 'is-active' : ''} onClick={() => setMode('gross-to-net')}>Bruto → Neto</button>
        <button type="button" class={mode === 'net-to-gross' ? 'is-active' : ''} onClick={() => setMode('net-to-gross')}>Neto → Bruto</button>
      </div>

      <NumberField
        label={`Paga ${mode === 'gross-to-net' ? 'BRUTO' : 'NETO'} mujore`}
        value={amount}
        onChange={setAmount}
        suffix={currency === 'ALL' ? 'Lek' : '€'}
        presets={presets}
        autoFocus
      />

      <div class="result mt-6 pop" aria-live="polite">
        <div class="result-label">{headlineLabel} mujore</div>
        <div class="result-value" style="color:#16a34a">{fmtCurrency(headline, currency)}</div>
      </div>

      <dl class="mt-4 grid grid-cols-2 gap-2.5">
        <Stat label={mode === 'gross-to-net' ? 'Bruto' : 'Neto'} value={fmtCurrency(mode === 'gross-to-net' ? result.gross : result.net, currency)} />
        <Stat label={country === 'AL' ? 'Sigurime (11.2%)' : 'Pensioni (5%)'} value={`− ${fmtCurrency(result.ssc, currency)}`} negative />
        <Stat label="Tatim mbi të ardhurat" value={`− ${fmtCurrency(result.pit, currency)}`} negative />
        <Stat label="Kosto për punëdhënësin" value={fmtCurrency(employerCost, currency)} />
      </dl>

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
function Stat({ label, value, negative = false }: { label: string; value: string; negative?: boolean }) {
  return (
    <div class={`stat ${negative ? 'stat--negative' : ''}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
