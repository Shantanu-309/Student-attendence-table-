import { useEffect, useMemo, useState } from "react";
import * as api from "../api/client";
import { ATTENDANCE_SUBJECTS } from "../constants/subjects";
import { useToast } from "../context/ToastContext";
import { tw } from "../ui/presets";

function formatRowDate(d) {
  if (d == null) return "—";
  if (typeof d === "string") return d;
  if (Array.isArray(d) && d.length >= 3) return `${d[0]}-${String(d[1]).padStart(2, "0")}-${String(d[2]).padStart(2, "0")}`;
  return String(d);
}

/** Subject → { present, total } for the currently loaded rows */
function subjectPercentages(rows) {
  const m = new Map();
  for (const r of rows) {
    const sub = r.subject?.trim() || "—";
    if (!m.has(sub)) m.set(sub, { present: 0, total: 0 });
    const x = m.get(sub);
    x.total += 1;
    if (r.status === "PRESENT") x.present += 1;
  }
  return [...m.entries()]
    .map(([subject, { present, total }]) => ({
      subject,
      pct: total ? (100 * present) / total : 0,
      present,
      total,
    }))
    .sort((a, b) => a.subject.localeCompare(b.subject));
}

export function Attendance() {
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadRecords, setLoadRecords] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState(null);

  const [studentId, setStudentId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [subject, setSubject] = useState(ATTENDANCE_SUBJECTS[0] ?? "Math");
  const [status, setStatus] = useState("PRESENT");

  const [filterStudent, setFilterStudent] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [rows, setRows] = useState(null);

  const subjectStats = useMemo(() => (rows?.length ? subjectPercentages(rows) : []), [rows]);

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

  async function handleSave(e) {
    e.preventDefault();
    if (!studentId) {
      showToast("Select a student", true);
      return;
    }
    setSaveLoading(true);
    try {
      await api.markAttendance({
        studentId: Number(studentId),
        date,
        subject,
        status,
      });
      showToast("Attendance saved");
    } catch (err) {
      showToast(err.message || "Save failed", true);
    } finally {
      setSaveLoading(false);
    }
  }

  async function loadByStudent() {
    if (!filterStudent) {
      showToast("Pick a student", true);
      return;
    }
    setLoadRecords(true);
    setRows(null);
    try {
      const data = await api.getAttendanceByStudent(Number(filterStudent), filterSubject || undefined);
      setRows(data);
    } catch (err) {
      showToast(err.message || "Load failed", true);
      setRows([]);
    } finally {
      setLoadRecords(false);
    }
  }

  async function loadByDate() {
    if (!filterDate) {
      showToast("Pick a date", true);
      return;
    }
    setLoadRecords(true);
    setRows(null);
    try {
      const data = await api.getAttendanceByDate(filterDate, filterSubject || undefined);
      setRows(data);
    } catch (err) {
      showToast(err.message || "Load failed", true);
      setRows([]);
    } finally {
      setLoadRecords(false);
    }
  }

  const { input, label, section, btnPrimary, btnGhost } = tw;

  return (
    <>
      <div className="mb-10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Attendance</h1>
        <p className="mt-2 text-slate-600">Subject-wise attendance: multiple entries per student per day.</p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      <section className={`${section} mb-8`}>
        <h2 className="font-display text-lg font-semibold text-slate-900">Mark attendance</h2>
        {loadingStudents ? (
          <div className="mt-6 flex items-center gap-2 text-sm text-slate-600">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            Loading students…
          </div>
        ) : (
          <form className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end" onSubmit={handleSave}>
            <div className="sm:col-span-2 lg:col-span-1">
              <label className={label} htmlFor="attStudent">
                Student
              </label>
              <select
                id="attStudent"
                className={input}
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
              >
                <option value="">Select student</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="attSubject">
                Subject
              </label>
              <select
                id="attSubject"
                className={input}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              >
                {ATTENDANCE_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="attDate">
                Date
              </label>
              <input id="attDate" type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div>
              <label className={label} htmlFor="attStatus">
                Status
              </label>
              <select id="attStatus" className={input} value={status} onChange={(e) => setStatus(e.target.value)} required>
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <button type="submit" className={btnPrimary} disabled={saveLoading}>
                {saveLoading ? "Saving…" : "Save attendance"}
              </button>
            </div>
          </form>
        )}
      </section>

      <section className={section}>
        <h2 className="font-display text-lg font-semibold text-slate-900">View records</h2>
        <div className="mt-6 flex flex-wrap items-end gap-4">
          <div className="min-w-[160px] flex-1">
            <label className={label} htmlFor="filterStudent">
              By student
            </label>
            <select
              id="filterStudent"
              className={input}
              value={filterStudent}
              onChange={(e) => setFilterStudent(e.target.value)}
            >
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-[160px] flex-1">
            <label className={label} htmlFor="filterDate">
              By date
            </label>
            <input
              id="filterDate"
              type="date"
              className={input}
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>
          <div className="min-w-[160px] flex-1">
            <label className={label} htmlFor="filterSubject">
              Filter by subject
            </label>
            <select
              id="filterSubject"
              className={input}
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
            >
              <option value="">All subjects</option>
              {ATTENDANCE_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2 pb-0.5">
            <button type="button" className={btnGhost} onClick={loadByStudent} disabled={loadRecords}>
              {loadRecords ? "Loading…" : "Load by student"}
            </button>
            <button type="button" className={btnGhost} onClick={loadByDate} disabled={loadRecords}>
              Load by date
            </button>
          </div>
        </div>

        <div className="mt-6">
          {rows === null && (
            <p className="text-sm text-slate-500">Use filters above to load attendance from the API.</p>
          )}
          {rows !== null && rows.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
              No records for this filter.
            </p>
          )}
          {rows && rows.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-slate-200/80">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-cyan-50/30">
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Student ID</th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Date</th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Subject</th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {rows.map((r) => (
                    <tr key={r.id ?? `${r.studentId}-${formatRowDate(r.date)}-${r.subject}`} className="border-b border-slate-100 hover:bg-indigo-50/30">
                      <td className="px-4 py-3.5 text-slate-700">{r.studentId}</td>
                      <td className="px-4 py-3.5 text-slate-600">{formatRowDate(r.date)}</td>
                      <td className="px-4 py-3.5 text-slate-700">{r.subject ?? "—"}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                            r.status === "PRESENT"
                              ? "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/60"
                              : "bg-rose-100 text-rose-800 ring-1 ring-rose-200/60"
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {rows && rows.length > 0 && subjectStats.length > 0 && (
            <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Subject attendance (this result set)</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {subjectStats.map(({ subject: sub, pct, present, total }) => (
                  <li
                    key={sub}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm"
                  >
                    <span className="font-medium text-slate-900">{sub}</span>
                    <span className="text-slate-500"> · </span>
                    <span className="tabular-nums font-semibold text-indigo-700">{pct.toFixed(1)}%</span>
                    <span className="text-slate-400">
                      {" "}
                      ({present}/{total})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
