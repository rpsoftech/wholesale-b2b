import { forwardRef } from "react";

export function FieldLabel({ children, optional, aside }) {
  return (
    <div className="flex items-center justify-between mb-1.5">
      <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
        {children}
        {optional && (
          <span className="ml-1.5 normal-case tracking-normal text-[10px] text-slate-400 font-normal">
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
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        )}
        <input
          ref={ref}
          {...props}
          className={`w-full rounded-xl bg-slate-50 ring-1 ${
            error ? "ring-rose-400" : "ring-slate-200"
          } focus:ring-2 ${
            error ? "focus:ring-rose-400/70" : "focus:ring-amber-300"
          } focus:bg-white py-2.5 sm:py-3 ${pl} ${pr} text-[15px] sm:text-[14px] text-slate-800 placeholder:text-slate-400 outline-none transition-all`}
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
        <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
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
        className={`w-full rounded-xl bg-slate-50 ring-1 ${
          error ? "ring-rose-400" : "ring-slate-200"
        } focus:ring-2 ${
          error ? "focus:ring-rose-400/70" : "focus:ring-amber-300"
        } focus:bg-white py-2.5 px-3.5 text-[15px] sm:text-[14px] text-slate-800 placeholder:text-slate-400 outline-none transition-all resize-none`}
      />
      {error && (
        <p className="mt-1 text-[11px] font-medium text-rose-600">{error}</p>
      )}
      {!error && hint && (
        <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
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
          className={`w-full appearance-none rounded-xl bg-slate-50 ring-1 ${
            error ? "ring-rose-400" : "ring-slate-200"
          } focus:ring-2 ${
            error ? "focus:ring-rose-400/70" : "focus:ring-amber-300"
          } focus:bg-white py-2.5 sm:py-3 pl-3.5 pr-9 text-[14px] text-slate-800 outline-none transition-all`}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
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
        <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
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
                  ? "bg-amber-500 text-white shadow-sm shadow-amber-500/30"
                  : "bg-slate-50 ring-1 ring-slate-200 text-slate-700 hover:bg-white hover:ring-amber-300"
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
            ? "bg-gradient-to-r from-amber-400 to-amber-600"
            : "bg-slate-300"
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
      <span className="text-[12.5px] text-slate-600">{label}</span>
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
            ? "bg-gradient-to-br from-amber-400 to-amber-600 ring-amber-500"
            : "bg-white ring-slate-300 hover:ring-amber-400"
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
      <span className="text-[12.5px] text-slate-600 leading-relaxed">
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
              i < score ? active.color : "bg-slate-200"
            }`}
          />
        ))}
      </div>
      <div className="mt-1 flex items-center justify-between text-[10px]">
        <span className="text-slate-500">Password strength</span>
        <span
          className={`font-semibold ${
            score < 2
              ? "text-rose-600"
              : score < 3
                ? "text-amber-700"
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
