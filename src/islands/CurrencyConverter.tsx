/** @jsxImportSource preact */
import { useEffect, useMemo, useState } from 'preact/hooks';
import NumberField from './NumberField';
import ResultActions from './ResultActions';
import Icon from './Icon';
import { fmtNumber } from '~/lib/format';

const FALLBACK: Record<string, number> = {
  EUR: 1, ALL: 109.5, USD: 1.08, GBP: 0.85, CHF: 0.94, TRY: 36.8, MKD: 61.5, RSD: 117.0,
};
const ORDER = ['ALL', 'EUR', 'USD', 'GBP', 'CHF', 'TRY', 'MKD', 'RSD'];
const CURRENCY_FLAG: Record<string, string> = {
  ALL: 'al', EUR: 'eu', USD: 'us', GBP: 'gb', CHF: 'ch', TRY: 'tr', MKD: 'mk', RSD: 'rs',
};

// fawazahmed0/currency-api via jsDelivr — free, no API key, daily rates, supports ALL/MKD/RSD
const API_URL = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/eur.json';
// Fallback mirror in case primary is slow
const API_FALLBACK = 'https://latest.currency-api.pages.dev/v1/currencies/eur.json';

export default function CurrencyConverter() {
  const [amount, setAmount] = useState(100);
  const [from, setFrom] = useState('EUR');
  const [to, setTo] = useState('ALL');
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK);
  const [updated, setUpdated] = useState<string>('kurs i paracaktuar');

  useEffect(() => {
    const parse = (d: any) => {
      const r = d?.eur;
      if (!r) return false;
      const mapped: Record<string, number> = { EUR: 1 };
      for (const code of ORDER) {
        const val = r[code.toLowerCase()];
        if (val) mapped[code] = val;
      }
      setRates(mapped);
      if (d.date) setUpdated('përditësuar ' + d.date);
      return true;
    };
    fetch(API_URL)
      .then((r) => r.json())
      .then((d) => { if (!parse(d)) throw new Error('bad'); })
      .catch(() =>
        fetch(API_FALLBACK)
          .then((r) => r.json())
          .then(parse)
          .catch(() => {})
      );
  }, []);

  const result = useMemo(() => {
    const inEur = amount / (rates[from] ?? 1);
    return inEur * (rates[to] ?? 1);
  }, [amount, from, to, rates]);

  const swap = () => { setFrom(to); setTo(from); };
  const decimals = to === 'ALL' ? 0 : 2;
  const headline = `${fmtNumber(result, decimals)} ${to}`;
  const shareText = `${fmtNumber(amount)} ${from} = ${headline} — Kalkulator.al`;

  return (
    <div class="card card-lg p-5 md:p-7 print-card">
      <div class="space-y-5">
        <div>
          <NumberField
            label={`Sasia (${from})`}
            value={amount}
            onChange={setAmount}
            suffix={from}
            decimals={from === 'ALL' ? 0 : 2}
            autoFocus
          />
          <div class="mt-2.5 flex flex-wrap gap-1.5">
            {ORDER.map((c) => (
              <button type="button" onClick={() => setFrom(c)} class={`chip ${from === c ? 'chip--active' : ''}`}>
                <img src={`https://flagcdn.com/w20/${CURRENCY_FLAG[c]}.png`} srcSet={`https://flagcdn.com/w40/${CURRENCY_FLAG[c]}.png 2x`} width="16" height="12" alt="" loading="lazy" decoding="async" class="rounded-[2px] inline-block align-middle mr-1" />{c}
              </button>
            ))}
          </div>
        </div>

        <div class="flex justify-center">
          <button type="button" onClick={swap}
            class="w-11 h-11 rounded-full border border-[var(--color-line)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)] text-[var(--color-ink-soft)] transition-all grid place-items-center"
            aria-label="Ndërro valutat">
            <Icon name="arrow-up-down" size={18} />
          </button>
        </div>

        <div>
          <div class="text-sm font-semibold mb-2 text-[var(--color-ink)]">Në {to}</div>
          <div class="result pop" aria-live="polite">
            <div class="result-value" style="color:#16a34a">
              {fmtNumber(result, decimals)}
              <span class="ml-2 text-xl font-semibold text-[var(--color-muted)]">{to}</span>
            </div>
          </div>
          <div class="mt-2.5 flex flex-wrap gap-1.5">
            {ORDER.map((c) => (
              <button type="button" onClick={() => setTo(c)} class={`chip ${to === c ? 'chip--active' : ''}`}>
                <img src={`https://flagcdn.com/w20/${CURRENCY_FLAG[c]}.png`} srcSet={`https://flagcdn.com/w40/${CURRENCY_FLAG[c]}.png 2x`} width="16" height="12" alt="" loading="lazy" decoding="async" class="rounded-[2px] inline-block align-middle mr-1" />{c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ResultActions text={shareText} shareTitle="Konvertim valutash" />

      <p class="mt-4 text-xs text-[var(--color-muted)] text-center">
        1 {from} = <span class="tabular-nums text-[var(--color-ink-soft)] font-semibold">{fmtNumber((rates[to] ?? 1) / (rates[from] ?? 1), 4)}</span> {to} · {updated}
      </p>
    </div>
  );
}
// test