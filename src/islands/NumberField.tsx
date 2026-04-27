/** @jsxImportSource preact */
import { useEffect, useRef, useState } from 'preact/hooks';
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

// Heroicons mini chevrons (20×20 viewBox, stroke-based)
function ChevronUp() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none"
      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
      width="11" height="11" aria-hidden="true">
      <path d="M4.5 15.75l7.5-7.5 7.5 7.5" />
    </svg>
  );
}
function ChevronDown() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none"
      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
      width="11" height="11" aria-hidden="true">
      <path d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  );
}

export default function NumberField({
  label, value, onChange, suffix, decimals = 0,
  step = 1, min = 0, max, presets, hint, autoFocus,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  // Ref (not state) for focus tracking — synchronous, avoids useEffect timing races
  // that cause the formatter to corrupt in-progress digit input (e.g. "2.000" + "0" → "2")
  const editing = useRef(false);
  const [text, setText] = useState<string>(fmtNumber(value, decimals));

  // Sync formatted display from external value changes (preset clicks, parent state changes).
  // Guard: skip while the user is actively editing so we never clobber in-progress typing.
  useEffect(() => {
    if (!editing.current) setText(fmtNumber(value, decimals));
  }, [value, decimals]);

  const handleFocus = () => {
    editing.current = true;
    // Show plain digits — no locale separators that would confuse parseLocaleNumber
    const raw = decimals > 0
      ? value.toFixed(decimals)
      : value === 0 ? '' : String(Math.round(value));
    setText(raw);
    // Select all after the DOM settles so the user can immediately overtype
    setTimeout(() => inputRef.current?.select(), 0);
  };

  const handleBlur = () => {
    editing.current = false;
    setText(fmtNumber(value, decimals));
  };

  const handleInput = (e: JSX.TargetedEvent<HTMLInputElement>) => {
    const raw = (e.currentTarget as HTMLInputElement).value;
    setText(raw);
    const parsed = parseLocaleNumber(raw);
    const clamped =
      max !== undefined && parsed > max ? max :
      parsed < min ? min :
      parsed;
    onChange(clamped);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(max !== undefined ? Math.min(value + step, max) : value + step);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(value - step, min));
    }
  };

  const handleIncrement = (e: MouseEvent) => {
    e.preventDefault(); // keep focus on the input
    onChange(max !== undefined ? Math.min(value + step, max) : value + step);
    inputRef.current?.focus();
  };

  const handleDecrement = (e: MouseEvent) => {
    e.preventDefault();
    onChange(Math.max(value - step, min));
    inputRef.current?.focus();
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
            value={text}
            onInput={handleInput}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            class="input"
            style={`padding-right: ${suffix ? '5.25rem' : '3rem'}`}
            aria-label={label}
          />

          {/* ── Stepper arrows ────────────────────────────────────── */}
          <div
            class="absolute right-0 inset-y-0 w-10 flex flex-col border-l border-[var(--color-line)] rounded-r-[0.875rem] overflow-hidden"
            style="pointer-events: auto;"
          >
            <button
              type="button"
              tabIndex={-1}
              aria-label="Rrit"
              onMouseDown={handleIncrement}
              class="flex-1 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-brand)] hover:bg-[var(--color-line-soft)] active:bg-[var(--color-line)] transition-colors duration-100"
            >
              <ChevronUp />
            </button>
            <div class="h-px shrink-0 bg-[var(--color-line)]" />
            <button
              type="button"
              tabIndex={-1}
              aria-label="Ul"
              onMouseDown={handleDecrement}
              class="flex-1 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-brand)] hover:bg-[var(--color-line-soft)] active:bg-[var(--color-line)] transition-colors duration-100"
            >
              <ChevronDown />
            </button>
          </div>

          {/* ── Currency / unit suffix ───────────────────────────── */}
          {suffix && (
            <span class="absolute right-12 top-1/2 -translate-y-1/2 text-base font-semibold text-[var(--color-muted)] select-none pointer-events-none">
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
