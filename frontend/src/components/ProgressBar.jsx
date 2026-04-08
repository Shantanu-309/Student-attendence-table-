/**
 * Horizontal bar: value 0–max (default 100). good = green tint, false = red.
 */
export function ProgressBar({ value, max = 100, good = true, className = "" }) {
  const n = value != null && !Number.isNaN(Number(value)) ? Number(value) : 0;
  const pct = max > 0 ? Math.min(100, Math.max(0, (n / max) * 100)) : 0;
  const fill = good
    ? "bg-gradient-to-r from-emerald-500 to-emerald-600"
    : "bg-gradient-to-r from-rose-500 to-rose-600";
  return (
    <div className={`mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 ${className}`}>
      <div className={`h-full rounded-full transition-all duration-500 ease-out ${fill}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
