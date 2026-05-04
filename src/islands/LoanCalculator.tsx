/** @jsxImportSource preact */
import { useMemo, useState } from 'preact/hooks';
import NumberField from './NumberField';
import ResultActions from './ResultActions';
import Icon from './Icon';
import { fmtCurrency } from '~/lib/format';

function monthlyPayment(p: number, annualRate: number, months: number) {
  if (months <= 0) return 0;
  const r = annualRate / 100 / 12;
  if (r === 0) return p / months;
  return (p * r) / (1 - Math.pow(1 + r, -months));
}

export default function LoanCalculator() {
  const [amount, setAmount] = useState<number>(2_000_000);
  const [rate, setRate] = useState<number>(7.5);
  const [years, setYears] = useState<number>(15);
  const [currency, setCurrency] = useState<'ALL' | 'EUR'>('ALL');
  const [showSchedule, setShowSchedule] = useState(false);

  const months = years * 12;
  const payment = useMemo(() => monthlyPayment(amount, rate, months), [amount, rate, months]);
  const total = payment * months;
  const interest = total - amount;

  const schedule = useMemo(() => {
    if (!showSchedule) return [];
    const r = rate / 100 / 12;
    let bal = amount;
    const rows: { m: number; principal: number; interest: number; balance: number }[] = [];
    for (let m = 1; m <= months; m++) {
      const i = bal * r;
      const p = payment - i;
      bal -= p;
      rows.push({ m, principal: p, interest: i, balance: Math.max(0, bal) });
    }
    return rows;
  }, [amount, rate, months, payment, showSchedule]);

  const shareText = `Kësti mujor: ${fmtCurrency(payment, currency)} për ${fmtCurrency(amount, currency)} në ${years} vjet (${rate}%) — Kalkulator.al`;

  return (
    <div class="card card-lg p-5 md:p-7 print-card">
      <div class="seg mb-6">
        <button type="button" class={currency === 'ALL' ? 'is-active' : ''} onClick={() => setCurrency('ALL')}>Lek</button>
        <button type="button" class={currency === 'EUR' ? 'is-active' : ''} onClick={() => setCurrency('EUR')}>Euro</button>
      </div>

      <div class="space-y-5">
        <NumberField
          label="Shuma e kredisë"
          value={amount}
          onChange={setAmount}
          suffix={currency === 'ALL' ? 'Lek' : '€'}
          max={currency === 'ALL' ? 5_000_000_000 : 50_000_000}
          presets={
            currency === 'ALL'
              ? [
                  { label: '500.000', value: 500_000 },
                  { label: '1M', value: 1_000_000 },
                  { label: '2M', value: 2_000_000 },
                  { label: '5M', value: 5_000_000 },
                  { label: '10M', value: 10_000_000 },
                ]
              : [
                  { label: '5.000', value: 5_000 },
                  { label: '10.000', value: 10_000 },
                  { label: '50.000', value: 50_000 },
                  { label: '100.000', value: 100_000 },
                ]
          }
          autoFocus
        />

        <div>
          <div class="flex justify-between items-baseline">
            <span class="text-sm font-semibold text-[var(--color-ink)]">Norma vjetore</span>
            <span class="text-2xl font-extrabold tabular-nums text-[var(--color-ink)]">{rate.toFixed(1)}%</span>
          </div>
          <input type="range" min="0.5" max="20" step="0.1" value={rate}
            class="range w-full mt-3"
            onInput={(e) => setRate(Number((e.currentTarget as HTMLInputElement).value))} />
        </div>

        <div>
          <div class="flex justify-between items-baseline">
            <span class="text-sm font-semibold text-[var(--color-ink)]">Afati</span>
            <span class="text-2xl font-extrabold tabular-nums text-[var(--color-ink)]">{years} vjet</span>
          </div>
          <input type="range" min="1" max="30" step="1" value={years}
            class="range w-full mt-3"
            onInput={(e) => setYears(Number((e.currentTarget as HTMLInputElement).value))} />
        </div>
      </div>

      <div class="result mt-6 pop" aria-live="polite">
        <div class="result-label">Kësti mujor</div>
        <div class="result-value" style="color:#16a34a">{fmtCurrency(payment, currency)}</div>
      </div>

      <dl class="mt-4 grid grid-cols-2 gap-2.5">
        <Stat label="Interesi total" value={fmtCurrency(interest, currency)} negative />
        <Stat label="Pagesa totale" value={fmtCurrency(total, currency)} />
      </dl>

      <ResultActions text={shareText} shareTitle="Llogaritja e kredisë" />

      <button type="button"
        class="mt-5 w-full h-11 rounded-xl border border-[var(--color-line)] hover:border-[var(--color-ink)] text-sm font-semibold text-[var(--color-ink-soft)] hover:text-[var(--color-ink)] transition-colors flex items-center justify-center gap-2"
        onClick={() => setShowSchedule((v) => !v)}>
        <span>{showSchedule ? 'Fshih' : 'Shfaq'} tabelën e amortizimit ({months} muaj)</span>
        <span class={`transition-transform ${showSchedule ? 'rotate-180' : ''}`}>
          <Icon name="chevron-down" size={16} />
        </span>
      </button>

      {showSchedule && (
        <div class="mt-3 max-h-96 overflow-auto border border-[var(--color-line)] rounded-xl">
          <table class="w-full text-sm">
            <thead class="bg-[var(--color-line-soft)] sticky top-0">
              <tr class="text-left">
                <th class="p-2.5 text-[var(--color-muted)] font-semibold">#</th>
                <th class="p-2.5 text-[var(--color-muted)] font-semibold">Principali</th>
                <th class="p-2.5 text-[var(--color-muted)] font-semibold">Interesi</th>
                <th class="p-2.5 text-[var(--color-muted)] font-semibold">Bilanci</th>
              </tr>
            </thead>
            <tbody class="tabular-nums">
              {schedule.map((r) => (
                <tr class="border-t border-[var(--color-line-soft)]">
                  <td class="p-2.5 text-[var(--color-muted)]">{r.m}</td>
                  <td class="p-2.5">{fmtCurrency(r.principal, currency)}</td>
                  <td class="p-2.5 text-[var(--color-ink-soft)]">{fmtCurrency(r.interest, currency)}</td>
                  <td class="p-2.5 font-semibold">{fmtCurrency(r.balance, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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
