/** @jsxImportSource preact */
import { useMemo, useState } from 'preact/hooks';
import NumberField from './NumberField';
import ResultActions from './ResultActions';
import { fmtNumber } from '~/lib/format';

const CATS = [
  { max: 18.5,    label: 'Nën peshë',         color: '#0ea5e9' },
  { max: 25,      label: 'Peshë normale',     color: '#16a34a' },
  { max: 30,      label: 'Mbipeshë',          color: '#f59e0b' },
  { max: 35,      label: 'Obezitet kl. I',    color: '#ef4444' },
  { max: 40,      label: 'Obezitet kl. II',   color: '#dc2626' },
  { max: Infinity, label: 'Obezitet kl. III', color: '#991b1b' },
];

export default function BmiCalculator() {
  const [height, setHeight] = useState(175);
  const [weight, setWeight] = useState(70);

  const { bmi, cat } = useMemo(() => {
    const m = height / 100;
    const v = m > 0 ? weight / (m * m) : 0;
    return { bmi: v, cat: CATS.find((c) => v < c.max)! };
  }, [height, weight]);

  const idealMin = (18.5 * (height / 100) ** 2);
  const idealMax = (24.9 * (height / 100) ** 2);
  const shareText = `BMI: ${fmtNumber(bmi, 1)} (${cat.label}) — Kalkulator.al`;

  return (
    <div class="card card-lg p-5 md:p-7 print-card">
      <div class="grid sm:grid-cols-2 gap-4">
        <NumberField label="Gjatësia" value={height} onChange={setHeight} suffix="cm" min={50} max={250} autoFocus
          presets={[{label:'160',value:160},{label:'170',value:170},{label:'175',value:175},{label:'180',value:180},{label:'185',value:185}]} />
        <NumberField label="Pesha" value={weight} onChange={setWeight} suffix="kg" min={20} max={300}
          presets={[{label:'60',value:60},{label:'70',value:70},{label:'80',value:80},{label:'90',value:90},{label:'100',value:100}]} />
      </div>

      <div class="result mt-6 pop" aria-live="polite">
        <div class="flex items-end gap-3 flex-wrap">
          <div>
            <div class="result-label">BMI</div>
            <div class="result-value" style={{ color: cat.color }}>{fmtNumber(bmi, 1)}</div>
          </div>
          <div class="ml-auto inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold mb-1"
               style={{ background: cat.color + '15', color: cat.color }}>
            <span class="w-2 h-2 rounded-full" style={{ background: cat.color }}></span>
            {cat.label}
          </div>
        </div>
      </div>

      {/* BMI scale */}
      <div class="mt-4">
        <div class="flex h-2 rounded-full overflow-hidden">
          {CATS.slice(0, -1).map((c) => <div class="flex-1" style={{ background: c.color }} />)}
        </div>
        <div class="flex justify-between mt-1.5 text-[10px] text-[var(--color-muted)] tabular-nums">
          <span>18.5</span><span>25</span><span>30</span><span>35</span><span>40+</span>
        </div>
      </div>

      <p class="mt-4 text-sm text-[var(--color-ink-soft)] text-center">
        Pesha ideale: <strong class="tabular-nums text-[var(--color-ink)]">{fmtNumber(idealMin, 1)} – {fmtNumber(idealMax, 1)} kg</strong>
      </p>

      <dl class="mt-4 grid grid-cols-2 gap-2.5">
        <Stat label="Gjatësia" value={`${height} cm`} />
        <Stat label="Pesha" value={`${weight} kg`} />
        <Stat label="Kategoria" value={cat.label} />
        <Stat label="Pesha ideale" value={`${fmtNumber(idealMin, 1)} – ${fmtNumber(idealMax, 1)} kg`} />
      </dl>

      <ResultActions text={shareText} shareTitle="Llogaritja BMI" />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div class="stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
