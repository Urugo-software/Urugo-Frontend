"use client";

import { useRef } from "react";

interface OtpCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  verified?: boolean;
  disabled?: boolean;
}

export function OtpCodeInput({ value, onChange, label, verified = false, disabled = false }: OtpCodeInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = value.slice(0, 6).split("");

  const setDigits = (raw: string, focusIndex?: number) => {
    const next = raw.replace(/\D/g, "").slice(0, 6);
    onChange(next);
    const targetIndex = focusIndex ?? Math.min(next.length, 5);
    inputRefs.current[targetIndex]?.focus();
  };

  return (
    <fieldset className="w-full min-w-0 space-y-2">
      <legend className="text-sm font-medium text-ink">{label}</legend>
      <div className="grid w-full min-w-0 grid-cols-6 gap-1.5 sm:gap-2" role="group" aria-label={label}>
        {Array.from({ length: 6 }, (_, index) => {
          const filled = Boolean(digits[index]);
          const colorClass = verified
            ? "border-emerald-600 bg-emerald-50 text-emerald-800"
            : filled
              ? "border-brand-blue bg-blue-50 text-ink"
              : "border-line bg-white text-ink";

          return (
            <input
              key={index}
              ref={(element) => { inputRefs.current[index] = element; }}
              aria-label={`${label}, digit ${index + 1} of 6`}
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              pattern="[0-9]*"
              maxLength={6}
              value={digits[index] ?? ""}
              disabled={disabled}
              onChange={(event) => {
                const entered = event.target.value.replace(/\D/g, "");
                if (entered.length > 1) {
                  setDigits(entered);
                  return;
                }
                const next = [...digits];
                if (entered) next[index] = entered;
                else next.splice(index, 1);
                const nextValue = next.join("").slice(0, 6);
                onChange(nextValue);
                if (entered && index < 5) inputRefs.current[index + 1]?.focus();
              }}
              onKeyDown={(event) => {
                if (event.key === "Backspace" && !digits[index] && index > 0) {
                  inputRefs.current[index - 1]?.focus();
                }
                if (event.key === "ArrowLeft" && index > 0) inputRefs.current[index - 1]?.focus();
                if (event.key === "ArrowRight" && index < 5) inputRefs.current[index + 1]?.focus();
              }}
              onPaste={(event) => {
                const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
                if (!pasted) return;
                event.preventDefault();
                setDigits(pasted);
              }}
              className={`h-11 w-full min-w-0 rounded-md border px-0 text-center text-base font-semibold outline-none transition-[border-color,background-color,color,box-shadow] duration-200 focus:ring-2 focus:ring-brand-blue/30 disabled:opacity-60 sm:h-12 sm:text-lg ${colorClass}`}
            />
          );
        })}
      </div>
    </fieldset>
  );
}
