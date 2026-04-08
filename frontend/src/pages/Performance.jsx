import { useCallback, useEffect, useMemo, useState } from "react";
import * as api from "../api/client";
import { ATTENDANCE_SUBJECTS } from "../constants/subjects";
import { useToast } from "../context/ToastContext";
import { tw } from "../ui/presets";
import { letterGrade, gradeBadgeClass, parseMarkField } from "../utils/academics";

const miniCard =
  "rounded-xl border border-slate-200/80 bg-gradient-to-br from-white to-violet-50/40 p-4 shadow-sm transition-all duration-200 hover:border-indigo-200/60 hover:shadow-md";

export function Performance() {
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [loadLoading, setLoadLoading] = useState(false);
  const [error, setError] = useState(null);

  const [studentId, setStudentId] = useState("");
  const [subject, setSubject] = useState(ATTENDANCE_SUBJECTS[0] ?? "Math");
  const [midMarks, setMidMarks] = useState("");
  const [finalMarks, setFinalMarks] = useState("");
  const [practicalMarks, setPracticalMarks] = useState("");
  const [records, setRecords] = useState([]);

  const fetchAll = useCallback(
    async (id) => {
      if (!id) {
        setRecords([]);
        return;
      }
      setLoadLoading(true);
      try {
        const list = await api.getPerformanceList(Number(id));
        setRecords(Array.isArray(list) ? list : []);
      } catch (e) {
        showToast(e.message || "Load failed", true);
        setRecords([]);
      } finally {
        setLoadLoading(false);
      }
    },
    [showToast]
  );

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

  useEffect(() => {
    if (!studentId) {
      setRecords([]);
      return;
    }
    fetchAll(studentId); 
  }, [studentId, fetchAll]);

  useEffect(() => {
    const p = records.find((r) => r.subject === subject);
    if (p) {
      setMidMarks(String(p.midMarks ?? ""));
      setFinalMarks(String(p.finalMarks ?? ""));
      setPracticalMarks(String(p.practicalMarks ?? ""));
    } else {
      setMidMarks("");
      setFinalMarks("");
      setPracticalMarks("");
    }
  }, [records, subject]);

  const currentRecord = useMemo(
    () => records.find((r) => r.subject === subject),
    [records, subject]
  );

  async function handleSubmit(e) {
    e.preventDefault();
    if (!studentId) {
      showToast("Select a student", true);
      return;
    }
    const mid = parseMarkField(midMarks, "Mid-term");
    const fin = parseMarkField(finalMarks, "Final");
    const prac = parseMarkField(practicalMarks, "Practical");
    if (!mid.ok) {
      showToast(mid.error, true);
      return;
    }
    if (!fin.ok) {
      showToast(fin.error, true);
      return;
    }
    if (!prac.ok) {
      showToast(prac.error, true);
      return;
    }
    setSaveLoading(true);
    try {
      await api.savePerformance({
        studentId: Number(studentId),
        subject,
        midMarks: mid.value,
        finalMarks: fin.value,
        practicalMarks: prac.value,
      });
      showToast("Marks saved");
      await fetchAll(studentId);
    } catch (err) {
      showToast(err.message || "Save failed", true);
    } finally {
      setSaveLoading(false);
    }
  }

  const { input, label, section, btnPrimary, btnGhost } = tw;

  return (
    <>
      <div className="mb-10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Performance</h1>
        <p className="mt-2 text-slate-600">Marks 0–100 per subject · GET /performance/{"{id}"} returns all rows.</p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <section className={section}>
          <h2 className="font-display text-lg font-semibold text-slate-900">Enter marks</h2>
          {loadingStudents ? (
            <div className="mt-6 flex items-center gap-2 text-sm text-slate-600">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              Loading students…
            </div>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className={label} htmlFor="pStudent">
                  Student
                </label>
                <select
                  id="pStudent"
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
                <label className={label} htmlFor="pSubject">
                  Subject
                </label>
                <select
                  id="pSubject"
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
                <label className={label} htmlFor="pMid">
                  Mid-term
                </label>
                <input
                  id="pMid"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  className={input}
                  value={midMarks}
                  onChange={(e) => setMidMarks(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={label} htmlFor="pFinal">
                  Final
                </label>
                <input
                  id="pFinal"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  className={input}
                  value={finalMarks}
                  onChange={(e) => setFinalMarks(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={label} htmlFor="pPrac">
                  Practical
                </label>
                <input
                  id="pPrac"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  className={input}
                  value={practicalMarks}
                  onChange={(e) => setPracticalMarks(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button type="submit" className={btnPrimary} disabled={saveLoading}>
                  {saveLoading ? "Saving…" : "Save marks"}
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => fetchAll(studentId)}
                  disabled={loadLoading || !studentId}
                >
                  {loadLoading ? "Loading…" : "Load saved"}
                </button>
              </div>
            </form>
          )}
        </section>

        <section className={section}>
          <h2 className="font-display text-lg font-semibold text-slate-900">Current record</h2>
          <div className="mt-6">
            {!studentId && <p className="text-sm text-slate-500">Select a student to load marks.</p>}
            {studentId && loadLoading && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                Loading…
              </div>
            )}
            {studentId && !loadLoading && !currentRecord && subject && (
              <p className="text-sm text-slate-500">
                No marks for <span className="font-medium text-slate-700">{subject}</span> yet. Enter scores
                and save.
              </p>
            )}
            {studentId && !loadLoading && currentRecord && (
              <>
                <p className="mb-3 text-sm text-slate-600">
                  Subject: <span className="font-semibold text-slate-900">{currentRecord.subject}</span>
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Mid-term", v: currentRecord.midMarks },
                    { label: "Final", v: currentRecord.finalMarks },
                    { label: "Practical", v: currentRecord.practicalMarks },
                  ].map(({ label, v }) => {
                    const g = letterGrade(v != null ? Number(v) : null);
                    return (
                      <div key={label} className={miniCard}>
                        <div className="flex items-start justify-between gap-1">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                          {g !== "—" && (
                            <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${gradeBadgeClass(g)}`}>
                              {g}
                            </span>
                          )}
                        </div>
                        <p className="mt-2 font-display text-2xl font-bold text-slate-900">{v}</p>
                      </div>
                    );
                  })}
                </div>
                {records.length > 1 && (
                  <p className="mt-4 text-xs text-slate-500">
                    This student has {records.length} subject records. Use the subject dropdown to edit another.
                  </p>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
