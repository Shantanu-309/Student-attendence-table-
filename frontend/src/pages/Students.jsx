import { useCallback, useEffect, useState } from "react";
import * as api from "../api/client";
import { useToast } from "../context/ToastContext";
import { tw } from "../ui/presets";

export function Students() {
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [classOptions, setClassOptions] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingSave, setLoadingSave] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ name: "", class: "", section: "" });
  const [nameQuery, setNameQuery] = useState("");
  const [debouncedName, setDebouncedName] = useState("");
  const [classFilter, setClassFilter] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedName(nameQuery.trim()), 300);
    return () => clearTimeout(t);
  }, [nameQuery]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await api.getStudents();
        if (!cancelled) {
          const classes = [...new Set(list.map((s) => s["class"]).filter(Boolean))].sort();
          setClassOptions(classes);
        }
      } catch {
        /* ignore — table load will surface errors */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(async () => {
    setLoadingList(true);
    setError(null);
    try {
      const list = await api.getStudents({
        name: debouncedName || undefined,
        studentClass: classFilter || undefined,
      });
      setStudents(list);
    } catch (e) {
      setError(e.message || "Could not load students");
      setStudents([]);
    } finally {
      setLoadingList(false);
    }
  }, [debouncedName, classFilter]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function handleSubmit(e) {
    e.preventDefault();
    const name = form.name.trim();
    const cls = form.class.trim();
    const section = form.section.trim();
    if (!name || !cls || !section) {
      showToast("Name, class, and section are required", true);
      return;
    }
    setLoadingSave(true);
    try {
      await api.createStudent({
        name,
        class: cls,
        section,
      });
      setForm({ name: "", class: "", section: "" });
      showToast("Student saved");
      await refresh();
      const all = await api.getStudents();
      setClassOptions([...new Set(all.map((s) => s["class"]).filter(Boolean))].sort());
    } catch (err) {
      showToast(err.message || "Save failed", true);
    } finally {
      setLoadingSave(false);
    }
  }

  const input = tw.input + " placeholder:text-slate-400";

  return (
    <>
      <div className="mb-10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Students</h1>
        <p className="mt-2 text-slate-600">Add students, search by name, filter by class.</p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <section className={tw.sectionHover}>
          <h2 className="font-display text-lg font-semibold text-slate-900">Add student</h2>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className={tw.label} htmlFor="sName">
                Name
              </label>
              <input
                id="sName"
                className={input}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                autoComplete="name"
                required
              />
            </div>
            <div>
              <label className={tw.label} htmlFor="sClass">
                Class
              </label>
              <input
                id="sClass"
                className={input}
                value={form.class}
                onChange={(e) => setForm((f) => ({ ...f, class: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className={tw.label} htmlFor="sSection">
                Section
              </label>
              <input
                id="sSection"
                className={input}
                value={form.section}
                onChange={(e) => setForm((f) => ({ ...f, section: e.target.value }))}
                required
              />
            </div>
            <div className="pt-2">
              <button type="submit" className={tw.btnPrimary} disabled={loadingSave}>
                {loadingSave ? "Saving…" : "Save student"}
              </button>
            </div>
          </form>
        </section>

        <section className={tw.sectionHover}>
          <h2 className="font-display text-lg font-semibold text-slate-900">Directory</h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="min-w-[140px] flex-1">
              <label className={tw.label} htmlFor="dirSearch">
                Search name
              </label>
              <input
                id="dirSearch"
                type="search"
                className={input}
                placeholder="Type to search…"
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
              />
            </div>
            <div className="min-w-[140px] flex-1">
              <label className={tw.label} htmlFor="dirClass">
                Class
              </label>
              <select
                id="dirClass"
                className={input}
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
              >
                <option value="">All classes</option>
                {classOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-6">
            {loadingList ? (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                Loading…
              </div>
            ) : students.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 py-10 text-center text-sm text-slate-500">
                {!debouncedName && !classFilter ? "No students yet." : "No students match your search or class filter."}
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200/80">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-indigo-50/40">
                      <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Name</th>
                      <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Class</th>
                      <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Section</th>
                      <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">ID</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {students.map((s) => (
                      <tr
                        key={s.id}
                        className="border-b border-slate-100 transition-colors duration-200 hover:bg-indigo-50/40"
                      >
                        <td className="px-4 py-3.5 text-sm font-medium text-slate-800">{s.name}</td>
                        <td className="px-4 py-3.5 text-sm text-slate-600">{s.class}</td>
                        <td className="px-4 py-3.5 text-sm text-slate-600">{s.section}</td>
                        <td className="px-4 py-3.5 text-sm text-slate-400">#{s.id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
