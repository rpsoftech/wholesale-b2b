import { forwardRef } from "react";

export function FieldLabel({ children, optional, aside }) {
  return (
    <div className="flex items-center justify-between mb-1.5">
      <label className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-ink">
        {children}
        {optional && (
          <span className="ml-1.5 normal-case tracking-normal text-[10px] text-muted-ink/70 font-normal">
            (optional)
          </span>
        )}
      </label>
      {aside}
    </div>
  );
}

export const TextField = forwardRef(function TextField(
  {
    label,
    optional,
    aside,
    icon: Icon,
    trailing,
    error,
    hint,
    className = "",
    ...props
  },
  ref
) {
  const pl = Icon ? "pl-10" : "pl-3.5";
  const pr = trailing ? "pr-11" : "pr-3.5";
  return (
    <div className={className}>
      {label && (
        <FieldLabel optional={optional} aside={aside}>
          {label}
        </FieldLabel>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
        )}
        <input
          ref={ref}
          {...props}
          className={`w-full rounded-xl border bg-white ${
            error ? "border-rose-400" : "border-line"
          } focus:ring-2 ${
            error ? "focus:border-rose-400 focus:ring-rose-400/20" : "focus:border-gold focus:ring-gold/20"
          } py-2.5 sm:py-3 ${pl} ${pr} text-[15px] sm:text-[14px] text-ink placeholder:text-muted-ink/60 outline-none transition-all`}
        />
        {trailing && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {trailing}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1 text-[11px] font-medium text-rose-600">{error}</p>
      )}
      {!error && hint && (
        <p className="mt-1 text-[11px] text-muted-ink">{hint}</p>
      )}
    </div>
  );
});

export function Textarea({ label, optional, error, hint, className = "", rows = 3, ...props }) {
  return (
    <div className={className}>
      {label && <FieldLabel optional={optional}>{label}</FieldLabel>}
      <textarea
        rows={rows}
        {...props}
        className={`w-full rounded-xl border bg-white ${
          error ? "border-rose-400" : "border-line"
        } focus:ring-2 ${
          error ? "focus:border-rose-400 focus:ring-rose-400/20" : "focus:border-gold focus:ring-gold/20"
        } py-2.5 px-3.5 text-[15px] sm:text-[14px] text-ink placeholder:text-muted-ink/60 outline-none transition-all resize-none`}
      />
      {error && (
        <p className="mt-1 text-[11px] font-medium text-rose-600">{error}</p>
      )}
      {!error && hint && (
        <p className="mt-1 text-[11px] text-muted-ink">{hint}</p>
      )}
    </div>
  );
}

export function SelectField({ label, optional, error, hint, options = [], className = "", ...props }) {
  return (
    <div className={className}>
      {label && <FieldLabel optional={optional}>{label}</FieldLabel>}
      <div className="relative">
        <select
          {...props}
          className={`w-full appearance-none rounded-xl border bg-white ${
            error ? "border-rose-400" : "border-line"
          } focus:ring-2 ${
            error ? "focus:border-rose-400 focus:ring-rose-400/20" : "focus:border-gold focus:ring-gold/20"
          } py-2.5 sm:py-3 pl-3.5 pr-9 text-[14px] text-ink outline-none transition-all`}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {error && (
        <p className="mt-1 text-[11px] font-medium text-rose-600">{error}</p>
      )}
      {!error && hint && (
        <p className="mt-1 text-[11px] text-muted-ink">{hint}</p>
      )}
    </div>
  );
}

export function PillRadioGroup({ label, name, value, onChange, options }) {
  return (
    <div>
      {label && <FieldLabel>{label}</FieldLabel>}
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const checked = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                checked
                  ? "bg-ink text-white shadow-sm shadow-ink/20"
                  : "bg-white ring-1 ring-line text-ink/80 hover:ring-gold hover:text-gold"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer select-none">
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors ${
          checked
            ? "bg-gold"
            : "bg-line"
        }`}
        role="switch"
        aria-checked={checked}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
            checked ? "left-[18px]" : "left-0.5"
          }`}
        />
      </button>
      <span className="text-[12.5px] text-muted-ink">{label}</span>
    </label>
  );
}

export function Checkbox({ checked, onChange, label, children }) {
  return (
    <label className="flex items-start gap-2.5 cursor-pointer select-none">
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 mt-0.5 h-4 w-4 rounded ring-1 transition-all ${
          checked
            ? "bg-gold ring-gold"
            : "bg-white ring-line hover:ring-gold"
        }`}
        role="checkbox"
        aria-checked={checked}
      >
        {checked && (
          <svg
            className="absolute inset-0 h-full w-full p-0.5 text-white"
            viewBox="0 0 16 16"
            fill="none"
          >
            <path
              d="M3 8l3.5 3.5L13 5"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
      <span className="text-[12.5px] text-muted-ink leading-relaxed">
        {label || children}
      </span>
    </label>
  );
}

export function PasswordStrength({ value = "" }) {
  const score = scorePassword(value);
  const levels = [
    { label: "Too short", color: "bg-rose-400" },
    { label: "Weak", color: "bg-rose-400" },
    { label: "Fair", color: "bg-amber-400" },
    { label: "Good", color: "bg-emerald-400" },
    { label: "Strong", color: "bg-emerald-500" },
  ];
  const active = levels[score];
  return (
    <div className="mt-2">
      <div className="flex items-center gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i < score ? active.color : "bg-line"
            }`}
          />
        ))}
      </div>
      <div className="mt-1 flex items-center justify-between text-[10px]">
        <span className="text-muted-ink">Password strength</span>
        <span
          className={`font-semibold ${
            score < 2
              ? "text-rose-600"
              : score < 3
                ? "text-gold"
                : "text-emerald-700"
          }`}
        >
          {active.label}
        </span>
      </div>
    </div>
  );
}

function scorePassword(pwd) {
  if (!pwd || pwd.length < 6) return 0;
  let s = 0;
  if (pwd.length >= 8) s++;
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) s++;
  if (/\d/.test(pwd)) s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;
  return Math.min(s, 4);
}
