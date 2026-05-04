/** @jsxImportSource preact */
import { useEffect, useRef } from 'preact/hooks';
import type { JSX } from 'preact';
import { fmtNumber, parseLocaleNumber } from '~/lib/format';

interface Props {
  label: string;
  value: number;
  onChange: (n: number) => void;
  suffix?: string;
  decimals?: number;
  step?: number;
  min?: number;
  max?: number;
  presets?: { label: string; value: number }[];
  hint?: string;
  autoFocus?: boolean;
}

export default function NumberField({
  label, value, onChange, suffix, decimals = 0,
  step = 1, min = 0, max, presets, hint, autoFocus,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Always-current refs — never stale inside event handlers
  const valueRef    = useRef(value);
  const decimalsRef = useRef(decimals);
  const maxRef      = useRef(max);
  const minRef      = useRef(min);
  valueRef.current    = value;
  decimalsRef.current = decimals;
  maxRef.current      = max;
  minRef.current      = min;

  // Sync formatted value to DOM only when the input is NOT actively focused.
  // Uses document.activeElement — a synchronous, never-stale DOM check.
  useEffect(() => {
    const el = inputRef.current;
    if (el && document.activeElement !== el) {
      el.value = fmtNumber(value, decimals);
    }
  }, [value, decimals]);

  const handleFocus = () => {
    const el = inputRef.current;
    if (!el) return;
    const v = valueRef.current;
    const d = decimalsRef.current;
    // Show raw digits while editing — no thousands separators. Empty for 0.
    el.value = v === 0 ? '' : d > 0 ? v.toFixed(d) : String(Math.round(v));
    el.select();
  };

  const handleInput = (e: JSX.TargetedEvent<HTMLInputElement>) => {
    const raw = (e.currentTarget as HTMLInputElement).value;
    const parsed = parseLocaleNumber(raw);
    let v = isFinite(parsed) ? parsed : 0;
    // Clamp to max immediately so values can't grow out of screen
    if (maxRef.current !== undefined && v > maxRef.current) v = maxRef.current;
    onChange(v);
  };

  const handleBlur = () => {
    const el = inputRef.current;
    if (!el) return;
    const v = valueRef.current;
    const d = decimalsRef.current;
    // Clamp only on blur
    let clamped = isFinite(v) ? v : 0;
    if (maxRef.current !== undefined && clamped > maxRef.current) clamped = maxRef.current;
    if (clamped < minRef.current) clamped = minRef.current;
    if (clamped !== v) onChange(clamped);
    el.value = fmtNumber(clamped, d);
  };

  return (
    <div>
      <label class="block">
        <span class="text-sm font-semibold text-[var(--color-ink)]">{label}</span>
        <div class="relative mt-2">
          <input
            ref={inputRef}
            type="text"
            inputMode="decimal"
            autocomplete="off"
            autoFocus={autoFocus}
            onFocus={handleFocus}
            onInput={handleInput}
            onBlur={handleBlur}
            class="input"
            aria-label={label}
          />
          {suffix && (
            <span class="absolute right-4 top-1/2 -translate-y-1/2 text-base font-semibold text-[var(--color-muted)] select-none pointer-events-none">
              {suffix}
            </span>
          )}
        </div>
      </label>

      {presets && presets.length > 0 && (
        <div class="mt-2.5 flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              type="button"
              onClick={() => onChange(p.value)}
              class={`chip ${value === p.value ? 'chip--active' : ''}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {hint && <div class="mt-1.5 text-xs text-[var(--color-muted)]">{hint}</div>}
    </div>
  );
}
