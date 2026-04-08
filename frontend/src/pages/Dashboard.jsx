import { useCallback, useEffect, useState } from "react";
import * as api from "../api/client";
import { ProgressBar } from "../components/ProgressBar";
import {
  ATTENDANCE_WARN_PCT,
  MARKS_WARN_THRESHOLD,
  attendanceIsGood,
  letterGrade,
  gradeBadgeClass,
  marksIsGood,
} from "../utils/academics";

function fmtPct(n) {
  if (n == null || Number.isNaN(n)) return "—";
  return `${Number(n).toFixed(1)}%`;
}

function fmtMarks(n) {
  if (n == null || Number.isNaN(n)) return "—";
  return Number(n).toFixed(2);
}

const iconUsers = (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const iconCheck = (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);
const iconChart = (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);

function StatCard({ accent, iconBg, icon, title, value, hint, extra }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white via-white to-slate-50/80 p-6 shadow-card transition-all duration-300 hover:scale-[1.02] hover:shadow-card-hover">
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent} opacity-90`} />
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconBg} text-white shadow-lg transition-transform duration-300 group-hover:scale-105`}
        >
          {icon}
        </div>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
      <p className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{hint}</p>
      {extra}
    </div>
  );
}

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [overallAtt, setOverallAtt] = useState(null);
  const [overallAvg, setOverallAvg] = useState(null);
  const [topThree, setTopThree] = useState([]);
  const [atRisk, setAtRisk] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const students = await api.getStudents();
      const n = students.length;
      setTotal(n);
      if (n === 0) {
        setOverallAtt(null);
        setOverallAvg(null);
        setTopThree([]);
        setAtRisk([]);
        return;
      }
      const reports = await Promise.all(students.map((s) => api.getReport(s.id)));
      let sumAtt = 0;
      let sumAvg = 0;
      const pairs = students.map((s, i) => ({ student: s, report: reports[i] }));
      reports.forEach((r) => {
        sumAtt += Number(r.attendancePercentage ?? 0);
        sumAvg += Number(r.averageMarks ?? 0);
      });
      setOverallAtt(sumAtt / n);
      setOverallAvg(sumAvg / n);

      const ranked = [...pairs].sort(
        (a, b) => Number(b.report.averageMarks ?? 0) - Number(a.report.averageMarks ?? 0)
      );
      setTopThree(ranked.slice(0, 3));

      setAtRisk(
        pairs.filter(
          ({ report: r }) =>
            Number(r.attendancePercentage ?? 0) < ATTENDANCE_WARN_PCT ||
            Number(r.averageMarks ?? 0) < MARKS_WARN_THRESHOLD
        )
      );
    } catch (e) {
      setError(e.message || "Failed to load dashboard");
      setTotal(0);
      setOverallAtt(null);
      setOverallAvg(null);
      setTopThree([]);
      setAtRisk([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const attBarPct = overallAtt != null ? Number(overallAtt) : 0;
  const marksBarPct = overallAvg != null ? Math.min(100, Number(overallAvg)) : 0;
  const cohortAttLow = overallAtt != null && Number(overallAtt) < ATTENDANCE_WARN_PCT;
  const cohortMarksLow = overallAvg != null && Number(overallAvg) < MARKS_WARN_THRESHOLD;

  return (
    <>
      <div className="mb-10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Dashboard</h1>
        <p className="mt-2 max-w-2xl text-base text-slate-600">
          Overview, alerts, and top performers (live from API).
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center gap-3 text-slate-600">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          Loading dashboard…
        </div>
      ) : (
        <>
          {total > 0 && (cohortAttLow || cohortMarksLow) && (
            <div className="mb-6 space-y-2 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
              <p className="font-semibold text-amber-900">Alerts</p>
              <ul className="list-inside list-disc space-y-1 text-amber-900/90">
                {cohortAttLow && (
                  <li>
                    School-wide average attendance is below {ATTENDANCE_WARN_PCT}% ({fmtPct(overallAtt)}).
                  </li>
                )}
                {cohortMarksLow && (
                  <li>
                    School-wide average marks are below {MARKS_WARN_THRESHOLD} ({fmtMarks(overallAvg)}).
                  </li>
                )}
              </ul>
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              accent="from-indigo-500 to-violet-500"
              iconBg="bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-indigo-500/30"
              icon={iconUsers}
              title="Total students"
              value={String(total)}
              hint="Registered in the system"
            />
            <StatCard
              accent="from-cyan-500 to-indigo-500"
              iconBg="bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-cyan-500/25"
              icon={iconCheck}
              title="Overall attendance"
              value={
                <span className={attendanceIsGood(overallAtt) ? "text-emerald-700" : "text-rose-700"}>
                  {fmtPct(overallAtt)}
                </span>
              }
              hint={`Target ≥ ${ATTENDANCE_WARN_PCT}%`}
              extra={
                total > 0 ? (
                  <>
                    <ProgressBar value={attBarPct} max={100} good={attendanceIsGood(overallAtt)} />
                    <p className="mt-1 text-xs text-slate-400">Bar = average attendance %</p>
                  </>
                ) : null
              }
            />
            <StatCard
              accent="from-violet-500 to-fuchsia-500"
              iconBg="bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-violet-500/25"
              icon={iconChart}
              title="Average marks"
              value={
                <span className={marksIsGood(overallAvg) ? "text-emerald-700" : "text-rose-700"}>
                  {fmtMarks(overallAvg)}
                </span>
              }
              hint={`Target ≥ ${MARKS_WARN_THRESHOLD} (0–100 scale)`}
              extra={
                total > 0 ? (
                  <>
                    <ProgressBar value={marksBarPct} max={100} good={marksIsGood(overallAvg)} />
                    <p className="mt-1 text-xs text-slate-400">Bar vs max 100</p>
                  </>
                ) : null
              }
            />
          </div>

          {total > 0 && topThree.length > 0 && (
            <section className="mt-10 rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm">
              <h2 className="font-display text-lg font-semibold text-slate-900">Top 3 by average marks</h2>
              <ul className="mt-4 space-y-4">
                {topThree.map(({ student: s, report: r }, idx) => {
                  const avg = Number(r.averageMarks ?? 0);
                  const g = letterGrade(avg);
                  return (
                    <li
                      key={s.id}
                      className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-800">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-medium text-slate-900">{s.name}</p>
                          <p className="text-xs text-slate-500">
                            {s["class"] != null ? `Class ${s["class"]}` : ""}
                            {s.section ? ` · Sec ${s.section}` : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col gap-1 sm:max-w-xs sm:flex-none">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="tabular-nums font-semibold text-slate-800">{fmtMarks(avg)}</span>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${gradeBadgeClass(g)}`}>{g}</span>
                        </div>
                        <ProgressBar value={Math.min(100, avg)} max={100} good={marksIsGood(avg)} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {total > 0 && atRisk.length > 0 && (
            <section className="mt-6 rounded-2xl border border-rose-100 bg-rose-50/40 p-6">
              <h2 className="font-display text-lg font-semibold text-rose-900">Students needing attention</h2>
              <p className="mt-1 text-sm text-rose-800/80">
                Attendance under {ATTENDANCE_WARN_PCT}% or average marks under {MARKS_WARN_THRESHOLD}.
              </p>
              <ul className="mt-3 divide-y divide-rose-100 text-sm text-rose-950">
                {atRisk.map(({ student: s, report: r }) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-xs text-rose-800">
                      Att {fmtPct(r.attendancePercentage)} · Avg {fmtMarks(r.averageMarks)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {total === 0 && !error && (
            <div className="mt-8 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-cyan-50/50 px-6 py-10 text-center text-slate-600 shadow-glow">
              Add students from the <span className="font-semibold text-indigo-700">Students</span> tab to see live
              metrics.
            </div>
          )}
        </>
      )}
    </>
  );
}
