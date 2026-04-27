/** @jsxImportSource preact */
import { useMemo, useState } from 'preact/hooks';
import ResultActions from './ResultActions';
import { fmtCurrency } from '~/lib/format';

// ── Albanian old-age pension — Social insurance (defined-benefit) ─────────────
// Source: SSA "Social Security Programs Throughout the World: Europe, 2018"
// Formula: pension = (years / required_years) × social_pension_base
//                  + 1% × avg_covered_earnings × years
//
// 2026 parameters:
//   Required contribution years: 39
//     (36y4m in 2018, rising 4 months/year → 2026: 36 + 4/12×9 = 39 years)
//   Monthly social pension base (minimum): 14 016 ALL
//     (7 064 ALL in 2018, indexed annually by ISSH; ~14 016 in 2025/2026)
//   SSC earnings ceiling: 176 580 ALL/month (2025 estimate)
//   Minimum qualifying period: 15 years
//   Normal retirement age (2026): men 65, women 62
//     (women: 60y8m in 2018 rising 2 mo/year × 8 years = 62y0m in 2026)
//   Early pension: up to 3 years early, requires ≥ full required years; −0.6%/month
//   Deferred pension: +0.5%/month after normal retirement age

const SOCIAL_PENSION_BASE = 14_016; // ALL/month — 2025/2026 estimate
const REQUIRED_YEARS = 39;           // 2026
const SSC_CEILING = 176_580;         // ALL/month
const MIN_YEARS = 15;
const EARLY_REDUCTION = 0.006;      // 0.6% per month
const DEFER_INCREASE = 0.005;       // 0.5% per month

function calcPension(avgGross: number, years: number, earlyMonths: number, deferMonths: number) {
  const covered = Math.min(avgGross, SSC_CEILING);
  const baseRatio = Math.min(years / REQUIRED_YEARS, 1); // can't exceed 100% of base
  const basePension = baseRatio * SOCIAL_PENSION_BASE;
  const earningsPension = 0.01 * covered * years;
  let total = basePension + earningsPension;
  total = Math.max(total, SOCIAL_PENSION_BASE); // floor = social pension base
  if (earlyMonths > 0) total *= 1 - EARLY_REDUCTION * earlyMonths;
  if (deferMonths > 0) total *= 1 + DEFER_INCREASE * deferMonths;
  return { basePension, earningsPension, total };
}

const fmt = (n: number) => Math.round(n).toLocaleString('sq-AL');
const presetSalaries = [50_000, 80_000, 100_000, 150_000, 200_000].map(v => ({ label: fmt(v), value: v }));

type Timing = 'normal' | 'early' | 'deferred';

export default function PensionCalculator() {
  const [avgSalary, setAvgSalary] = useState(80_000);
  const [years, setYears] = useState(35);
  const [timing, setTiming] = useState<Timing>('normal');
  const [earlyYears, setEarlyYears] = useState(1);
  const [deferYears, setDeferYears] = useState(1);

  const eligible = years >= MIN_YEARS;
  const earlyAllowed = years >= REQUIRED_YEARS && timing === 'early';

  const result = useMemo(() => {
    if (!eligible) return null;
    const earlyMonths = timing === 'early' && years >= REQUIRED_YEARS ? earlyYears * 12 : 0;
    const deferMonths = timing === 'deferred' ? deferYears * 12 : 0;
    return calcPension(avgSalary, years, earlyMonths, deferMonths);
  }, [avgSalary, years, timing, earlyYears, deferYears, eligible]);

  const shareText = result
    ? `Pensioni i llogaritur: ${fmt(result.total)} lek/muaj (Kalkulator.al)`
    : '';

  return (
    <div class="card card-lg p-5 md:p-7 print-card">
      {/* ── Salary input ── */}
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1" for="avg-salary">
          Paga mesatare bruto gjatë karrierës (lek/muaj)
        </label>
        <input
          id="avg-salary"
          type="number"
          class="input w-full"
          min={0}
          step={1000}
          value={avgSalary}
          onInput={(e) => setAvgSalary(Math.max(0, Number((e.target as HTMLInputElement).value)))}
        />
        <div class="flex flex-wrap gap-1.5 mt-2">
          {presetSalaries.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              class={`preset-btn${avgSalary === value ? ' is-active' : ''}`}
              onClick={() => setAvgSalary(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Years of contribution ── */}
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1" for="years">
          Vite kontributesh ({years} vite)
        </label>
        <input
          id="years"
          type="range"
          class="w-full accent-[var(--color-brand)]"
          min={0}
          max={50}
          step={1}
          value={years}
          onInput={(e) => setYears(Number((e.target as HTMLInputElement).value))}
        />
        <div class="flex justify-between text-xs text-[var(--color-muted)] mt-0.5">
          <span>0 vite</span>
          <span>Min. {MIN_YEARS} vite</span>
          <span>Plotë {REQUIRED_YEARS} vite</span>
          <span>50 vite</span>
        </div>
      </div>

      {/* ── Timing ── */}
      <div class="mb-5">
        <div class="block text-sm font-medium mb-1">Koha e daljes në pension</div>
        <div class="seg">
          <button type="button" class={timing === 'normal' ? 'is-active' : ''} onClick={() => setTiming('normal')}>
            Normal
          </button>
          <button
            type="button"
            class={timing === 'early' ? 'is-active' : ''}
            onClick={() => setTiming('early')}
            disabled={years < REQUIRED_YEARS}
            title={years < REQUIRED_YEARS ? `Kërkohen ≥ ${REQUIRED_YEARS} vite kontributesh` : ''}
          >
            Herët
          </button>
          <button type="button" class={timing === 'deferred' ? 'is-active' : ''} onClick={() => setTiming('deferred')}>
            Vonë
          </button>
        </div>

        {timing === 'early' && earlyAllowed && (
          <div class="mt-3">
            <label class="text-sm font-medium" for="early-years">
              Sa vite herët (max 3): <strong>{earlyYears}</strong>
            </label>
            <input
              id="early-years"
              type="range"
              class="w-full accent-[var(--color-brand)] mt-1"
              min={1} max={3} step={1}
              value={earlyYears}
              onInput={(e) => setEarlyYears(Number((e.target as HTMLInputElement).value))}
            />
            <p class="text-xs text-[var(--color-muted)] mt-0.5">
              Ulje: −{(EARLY_REDUCTION * earlyYears * 12 * 100).toFixed(1)}% ({earlyYears * 12} muaj × 0.6%)
            </p>
          </div>
        )}

        {timing === 'deferred' && (
          <div class="mt-3">
            <label class="text-sm font-medium" for="defer-years">
              Sa vite vonë: <strong>{deferYears}</strong>
            </label>
            <input
              id="defer-years"
              type="range"
              class="w-full accent-[var(--color-brand)] mt-1"
              min={1} max={5} step={1}
              value={deferYears}
              onInput={(e) => setDeferYears(Number((e.target as HTMLInputElement).value))}
            />
            <p class="text-xs text-[var(--color-muted)] mt-0.5">
              Shtesë: +{(DEFER_INCREASE * deferYears * 12 * 100).toFixed(1)}% ({deferYears * 12} muaj × 0.5%)
            </p>
          </div>
        )}
      </div>

      {/* ── Result ── */}
      {!eligible ? (
        <div class="result mt-2 bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 text-sm">
          Duhen të paktën <strong>{MIN_YEARS} vite kontributesh</strong> për t'u kualifikuar për pension pleqërie.
          Aktualisht keni {years} vite.
        </div>
      ) : result ? (
        <>
          <div class="result mt-2 pop" aria-live="polite">
            <div class="result-label">Pension mujor i llogaritur</div>
            <div class="result-value" style="color:#16a34a">{fmt(result.total)} lek</div>
          </div>

          <dl class="mt-4 grid grid-cols-2 gap-2.5">
            <Stat label="Pjesa bazë" value={`${fmt(result.basePension)} lek`} />
            <Stat label="Pjesa nga fitimet" value={`${fmt(result.earningsPension)} lek`} />
            <Stat label="Vite kontributesh" value={`${years} / ${REQUIRED_YEARS}`} />
            <Stat label="Paga mesatare (e kufizuar)" value={`${fmt(Math.min(avgSalary, SSC_CEILING))} lek`} />
          </dl>

          {avgSalary > SSC_CEILING && (
            <p class="mt-3 text-xs text-[var(--color-muted)]">
              * Paga juaj tejkalon tavanin e sigurimeve ({fmt(SSC_CEILING)} lek). Pjesa mbi tavan nuk llogaritet.
            </p>
          )}

          <ResultActions text={shareText} shareTitle="Llogaritja e pensionit" />
        </>
      ) : null}

      <p class="mt-4 text-xs text-[var(--color-muted)] leading-relaxed">
        Bazuar në formulën zyrtare të sigurimeve shoqërore shqiptare (Ligji 7703/1993 i ndryshuar).
        Parametrat 2026: bazë sociale {fmt(SOCIAL_PENSION_BASE)} lek/muaj · {REQUIRED_YEARS} vite të plota.
        Pension indeksohet çdo vit nga ISSH. Ky llogaritës është orientues — vlerat përfundimtare
        vlerësohen nga ISSH sipas historikut tuaj kontributiv.
      </p>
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
