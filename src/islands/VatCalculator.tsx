/** @jsxImportSource preact */
import { useMemo, useState } from 'preact/hooks';
import NumberField from './NumberField';
import ResultActions from './ResultActions';
import { fmtCurrency } from '~/lib/format';

type Mode = 'add' | 'remove';
const RATES = [20, 6, 0];

export default function VatCalculator() {
  const [amount, setAmount] = useState<number>(10000);
  const [rate, setRate] = useState<number>(20);
  const [mode, setMode] = useState<Mode>('add');

  const r = rate / 100;
  const result = useMemo(() => {
    if (mode === 'add') {
      const vat = amount * r;
      return { base: amount, vat, total: amount + vat };
    } else {
      const base = amount / (1 + r);
      return { base, vat: amount - base, total: amount };
    }
  }, [amount, rate, mode]);

  const headline = mode === 'add' ? result.total : result.base;
  const headlineLabel = mode === 'add' ? 'Vlera me TVSH' : 'Vlera pa TVSH';
  const shareText = `${headlineLabel} (${rate}%): ${fmtCurrency(headline, 'ALL')} — Kalkulator.al`;

  return (
    <div class="card card-lg p-5 md:p-7 print-card">
      <div class="seg mb-6">
        <button type="button" class={mode === 'add' ? 'is-active' : ''} onClick={() => setMode('add')}>Shto TVSH</button>
        <button type="button" class={mode === 'remove' ? 'is-active' : ''} onClick={() => setMode('remove')}>Hiq TVSH</button>
      </div>

      <NumberField
        label={mode === 'add' ? 'Vlera pa TVSH' : 'Vlera me TVSH (përfshirë)'}
        value={amount}
        onChange={setAmount}
        suffix="Lek"
        max={100_000_000_000}
        presets={[
          { label: '1.000', value: 1000 },
          { label: '5.000', value: 5000 },
          { label: '10.000', value: 10000 },
          { label: '50.000', value: 50000 },
          { label: '100.000', value: 100000 },
        ]}
        autoFocus
      />

      <div class="mt-5">
        <div class="text-sm font-semibold mb-2 text-[var(--color-ink)]">Norma TVSH</div>
        <div class="seg">
          {RATES.map((rt) => (
            <button type="button" class={rate === rt ? 'is-active' : ''} onClick={() => setRate(rt)}>
              {rt}%
            </button>
          ))}
        </div>
      </div>

      <div class="result mt-6 pop" aria-live="polite">
        <div class="result-label">{headlineLabel}</div>
        <div class="result-value" style="color:#16a34a">{fmtCurrency(headline, 'ALL')}</div>
      </div>

      <dl class="mt-4 grid grid-cols-2 gap-2.5">
        <Stat label={mode === 'add' ? 'Vlera pa TVSH' : 'Vlera me TVSH'} value={fmtCurrency(mode === 'add' ? result.base : result.total, 'ALL')} />
        <Stat label={`TVSH (${rate}%)`} value={fmtCurrency(result.vat, 'ALL')} negative />
      </dl>

      <ResultActions text={shareText} shareTitle="Llogaritja TVSH" />
    </div>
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
