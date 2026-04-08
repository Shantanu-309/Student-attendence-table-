/** Thresholds for dashboard / report alerts */
export const ATTENDANCE_WARN_PCT = 75;
export const MARKS_WARN_THRESHOLD = 40;
export const MARKS_MAX = 100;

/**
 * Letter grade from a 0–100 score (per assessment or average).
 * A ≥ 90, B ≥ 80, C ≥ 60, else F
 */
export function letterGrade(score) {
  if (score == null || Number.isNaN(Number(score))) return "—";
  const s = Number(score);
  if (s >= 90) return "A";
  if (s >= 80) return "B";
  if (s >= 60) return "C";
  return "F";
}

export function gradeBadgeClass(letter) {
  if (letter === "A") return "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/70";
  if (letter === "B") return "bg-cyan-100 text-cyan-800 ring-1 ring-cyan-200/70";
  if (letter === "C") return "bg-amber-100 text-amber-800 ring-1 ring-amber-200/70";
  if (letter === "F") return "bg-rose-100 text-rose-800 ring-1 ring-rose-200/70";
  return "bg-slate-100 text-slate-600 ring-1 ring-slate-200/60";
}

export function attendanceIsGood(pct) {
  if (pct == null || Number.isNaN(Number(pct))) return true;
  return Number(pct) >= ATTENDANCE_WARN_PCT;
}

export function marksIsGood(mark) {
  if (mark == null || Number.isNaN(Number(mark))) return true;
  return Number(mark) >= MARKS_WARN_THRESHOLD;
}

/** Parse mark string; returns { ok, value, error } */
export function parseMarkField(raw, label) {
  const t = String(raw ?? "").trim();
  if (t === "") return { ok: false, value: null, error: `${label} is required` };
  const n = Number(t);
  if (Number.isNaN(n)) return { ok: false, value: null, error: `${label} must be a number` };
  if (n < 0 || n > MARKS_MAX) return { ok: false, value: null, error: `${label} must be between 0 and ${MARKS_MAX}` };
  return { ok: true, value: n, error: null };
}
