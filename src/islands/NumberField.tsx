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

export default function NumberField({
  label, value, onChange, suffix, decimals = 0,
  step = 1, min = 0, max, presets, hint, autoFocus,
}: Props) {
  const [text, setText] = useState<string>(fmtNumber(value, decimals));
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // When unfocused: keep display in sync with external value changes
  useEffect(() => { if (!focused) setText(fmtNumber(value, decimals)); }, [value, decimals, focused]);

  // After focusing: select all (runs after the re-render that shows raw digits)
  useEffect(() => { if (focused) inputRef.current?.select(); }, [focused]);

  const onInput = (e: JSX.TargetedEvent<HTMLInputElement>) => {
    const raw = (e.currentTarget as HTMLInputElement).value;
    setText(raw);
    const parsed = parseLocaleNumber(raw);
    if (max !== undefined && parsed > max) onChange(max);
    else if (parsed < min) onChange(min);
    else onChange(parsed);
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
            onInput={onInput}
            onFocus={() => {
              // Show plain digits when editing — no locale thousands separators
              const raw = decimals > 0 ? value.toFixed(decimals) : value === 0 ? '' : String(Math.round(value));
              setFocused(true);
              setText(raw);
            }}
            onBlur={() => { setFocused(false); setText(fmtNumber(value, decimals)); }}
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
