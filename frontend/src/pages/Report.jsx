import { useEffect, useMemo, useState } from "react";
import * as api from "../api/client";
import { ProgressBar } from "../components/ProgressBar";
import { useToast } from "../context/ToastContext";
import { tw } from "../ui/presets";
import {
  ATTENDANCE_WARN_PCT,
  MARKS_WARN_THRESHOLD,
  attendanceIsGood,
  letterGrade,
  gradeBadgeClass,
  marksIsGood,
} from "../utils/academics";

function fmtNum(n) {
  if (n == null || Number.isNaN(Number(n))) return "—";
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function fmtPct(n) {
  if (n == null || Number.isNaN(Number(n))) return "—";
  return `${Number(n).toFixed(1)}%`;
}

const statBox =
  "rounded-xl border border-slate-200/80 bg-gradient-to-br from-white to-indigo-50/30 p-4 shadow-sm";

function MarkStat({ label, value }) {
  const num = value != null ? Number(value) : null;
  const isTotal = label === "Total";
  const g = !isTotal && num != null && !Number.isNaN(num) ? letterGrade(Math.min(100, num)) : "—";
  const good = marksIsGood(num);
  return (
    <div className={statBox}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        {!isTotal && g !== "—" && (
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${gradeBadgeClass(g)}`}>{g}</span>
        )}
      </div>
      <p className={`mt-2 font-display text-2xl font-bold ${good ? "text-emerald-800" : "text-rose-800"}`}>
        {fmtNum(value)}
      </p>
      {!isTotal && num != null && !Number.isNaN(num) && (
        <ProgressBar value={Math.min(100, num)} max={100} good={good} />
      )}
    </div>
  );
}

export function Report() {
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState(null);
  const [studentId, setStudentId] = useState("");
  const [report, setReport] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingStudents(true);
      setError(null);
      try {
        const list = await api.getStudents();
        if (!cancelled) setStudents(list);
      } catch (e) {
        if (!cancelled) {
          setError(e.message || "Could not load students");
          setStudents([]);
        }
      } finally {
        if (!cancelled) setLoadingStudents(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function generateReport() {
    if (!studentId) {
      showToast("Select a student", true);
      return;
    }
    setLoadingReport(true);
    setReport(null);
    try {
      const data = await api.getReport(Number(studentId));
      setReport(data);
    } catch (e) {
      showToast(e.message || "Could not load report", true);
    } finally {
      setLoadingReport(false);
    }
  }

  const alerts = useMemo(() => {
    if (!report) return [];
    const list = [];
    const att = Number(report.attendancePercentage ?? 0);
    if (att < ATTENDANCE_WARN_PCT) {
      list.push({ key: "att", text: `Attendance is below ${ATTENDANCE_WARN_PCT}% (${fmtPct(report.attendancePercentage)}).` });
    }
    const avg = report.averageMarks != null ? Number(report.averageMarks) : null;
    if (avg != null && !Number.isNaN(avg) && avg < MARKS_WARN_THRESHOLD) {
      list.push({
        key: "avg",
        text: `Average marks are below ${MARKS_WARN_THRESHOLD} (${fmtNum(report.averageMarks)}).`,
      });
    }
    const comps = [report.midTermMarks, report.finalMarks, report.practicalMarks];
    if (comps.some((c) => c != null && Number(c) < MARKS_WARN_THRESHOLD)) {
      list.push({
        key: "comp",
        text: `One or more components (mid / final / practical) are below ${MARKS_WARN_THRESHOLD}.`,
      });
    }
    return list;
  }, [report]);

  const { input, label, section, btnPrimary } = tw;
  const stu = report?.student;
  const attPct = report?.attendancePercentage != null ? Number(report.attendancePercentage) : null;
  const overallGrade = letterGrade(report?.averageMarks != null ? Number(report.averageMarks) : null);

  return (
    <>
      <div className="mb-10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Report</h1>
        <p className="mt-2 text-slate-600">Marks, attendance, letter grades, and alerts.</p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      <section className={section}>
        <h2 className="font-display text-lg font-semibold text-slate-900">Generate report</h2>
        {loadingStudents ? (
          <div className="mt-6 flex items-center gap-2 text-sm text-slate-600">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            Loading students…
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap items-end gap-4">
            <div className="min-w-[200px] flex-1">
              <label className={label} htmlFor="reportStudent">
                Student
              </label>
              <select
                id="reportStudent"
                className={input}
                value={studentId}
                onChange={(e) => {
                  setStudentId(e.target.value);
                  setReport(null);
                }}
              >
                <option value="">Select student</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="button" className={btnPrimary} onClick={generateReport} disabled={loadingReport || !studentId}>
              {loadingReport ? "Loading…" : "Generate report"}
            </button>
          </div>
        )}

        {report && (
          <div className="mt-10 space-y-6">
            {alerts.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                <p className="font-semibold text-amber-900">Warnings</p>
                <ul className="mt-2 list-inside list-disc space-y-1">
                  {alerts.map((a) => (
                    <li key={a.key}>{a.text}</li>
                  ))}
                </ul>
              </div>
            )}

            {stu && (
              <div className="rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3 text-sm text-slate-700">
                <span className="font-semibold text-slate-900">{stu.name}</span>
                {stu["class"] != null && (
                  <>
                    {" "}
                    · Class <span className="font-medium">{stu["class"]}</span>
                  </>
                )}
                {stu.section != null && (
                  <>
                    {" "}
                    · Section <span className="font-medium">{stu.section}</span>
                  </>
                )}
                <span className="text-slate-400"> · ID #{stu.id}</span>
                {overallGrade !== "—" && (
                  <span className={`ml-2 inline-flex rounded-full px-2 py-0.5 text-xs font-bold ${gradeBadgeClass(overallGrade)}`}>
                    Overall grade {overallGrade}
                  </span>
                )}
              </div>
            )}

            <div className={statBox}>
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Attendance</p>
                {attPct != null && !Number.isNaN(attPct) && (
                  <span
                    className={`text-xs font-semibold ${attendanceIsGood(attPct) ? "text-emerald-700" : "text-rose-700"}`}
                  >
                    {attendanceIsGood(attPct) ? "On track" : "Low"}
                  </span>
                )}
              </div>
              <p
                className={`mt-2 font-display text-2xl font-bold ${
                  attendanceIsGood(attPct) ? "text-emerald-800" : "text-rose-800"
                }`}
              >
                {fmtPct(report.attendancePercentage)}
              </p>
              {attPct != null && !Number.isNaN(attPct) && (
                <ProgressBar value={Math.min(100, attPct)} max={100} good={attendanceIsGood(attPct)} />
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <MarkStat label="Mid marks" value={report.midTermMarks} />
              <MarkStat label="Final marks" value={report.finalMarks} />
              <MarkStat label="Practical marks" value={report.practicalMarks} />
              <MarkStat label="Total" value={report.totalMarks} />
              <MarkStat label="Average" value={report.averageMarks} />
            </div>
          </div>
        )}
      </section>
    </>
  );
}
