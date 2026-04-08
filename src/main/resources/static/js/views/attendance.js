import * as api from "../api.js";
import { SUBJECTS } from "../subjects.js";
import { showToast } from "../toast.js";
import { tw } from "../ui/presets.js";

const { input, label, section, btnPrimary, btnGhost } = tw;

function esc(t) {
  const d = document.createElement("div");
  d.textContent = t ?? "";
  return d.innerHTML;
}

function optionsStudents(list, selectedId) {
  return `<option value="">Select student</option>${list
    .map(
      (s) =>
        `<option value="${s.id}" ${String(s.id) === String(selectedId) ? "selected" : ""}>${esc(
          s.name
        )}</option>`
    )
    .join("")}`;
}

function optionsSubjects(selected) {
  return SUBJECTS.map(
    (s) => `<option value="${esc(s)}" ${s === selected ? "selected" : ""}>${esc(s)}</option>`
  ).join("");
}

function optionsSubjectsWithAll(selected) {
  const allSel = !selected ? " selected" : "";
  return (
    `<option value=""${allSel}>All subjects</option>` +
    SUBJECTS.map(
      (s) => `<option value="${esc(s)}" ${s === selected ? "selected" : ""}>${esc(s)}</option>`
    ).join("")
  );
}

function formatRowDate(d) {
  if (d == null) return "—";
  if (typeof d === "string") return d;
  if (Array.isArray(d) && d.length >= 3)
    return `${d[0]}-${String(d[1]).padStart(2, "0")}-${String(d[2]).padStart(2, "0")}`;
  return String(d);
}

function subjectStats(rows) {
  const m = new Map();
  for (const r of rows) {
    const sub = (r.subject && String(r.subject).trim()) || "—";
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

export async function renderAttendance(root) {
  const students = await api.getStudents();

  root.innerHTML = `
    <div class="mb-10">
      <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900">Attendance</h1>
      <p class="mt-2 text-slate-600">Subject-wise attendance: multiple entries per student per day.</p>
    </div>
    <section class="${section} mb-8">
      <h2 class="font-display text-lg font-semibold text-slate-900">Mark attendance</h2>
      <form id="attForm" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
        <div class="sm:col-span-2 lg:col-span-1">
          <label class="${label}" for="attStudent">Student</label>
          <select class="${input}" id="attStudent" name="studentId" required>${optionsStudents(students, "")}</select>
        </div>
        <div>
          <label class="${label}" for="attSubject">Subject</label>
          <select class="${input}" id="attSubject" name="subject" required>${optionsSubjects(SUBJECTS[0])}</select>
        </div>
        <div>
          <label class="${label}" for="attDate">Date</label>
          <input class="${input}" id="attDate" name="date" type="date" required />
        </div>
        <div>
          <label class="${label}" for="attStatus">Status</label>
          <select class="${input}" id="attStatus" name="status" required>
            <option value="PRESENT">Present</option>
            <option value="ABSENT">Absent</option>
          </select>
        </div>
        <div class="sm:col-span-2 lg:col-span-4">
          <button type="submit" class="${btnPrimary}">Save attendance</button>
        </div>
      </form>
    </section>
    <section class="${section}">
      <h2 class="font-display text-lg font-semibold text-slate-900">View records</h2>
      <div class="mt-6 flex flex-wrap items-end gap-4">
        <div class="min-w-[160px] flex-1">
          <label class="${label}" for="filterStudent">By student</label>
          <select class="${input}" id="filterStudent">${optionsStudents(students, "")}</select>
        </div>
        <div class="min-w-[160px] flex-1">
          <label class="${label}" for="filterDate">By date</label>
          <input class="${input}" id="filterDate" type="date" />
        </div>
        <div class="min-w-[160px] flex-1">
          <label class="${label}" for="filterSubject">Filter by subject</label>
          <select class="${input}" id="filterSubject">${optionsSubjectsWithAll("")}</select>
        </div>
        <div class="flex flex-wrap gap-2 pb-0.5">
          <button type="button" class="${btnGhost}" id="btnLoadStudent">Load by student</button>
          <button type="button" class="${btnGhost}" id="btnLoadDate">Load by date</button>
        </div>
      </div>
      <div id="attList" class="mt-6"></div>
    </section>
  `;

  const listEl = root.querySelector("#attList");
  const attForm = root.querySelector("#attForm");

  const today = new Date().toISOString().slice(0, 10);
  root.querySelector("#attDate").value = today;

  function renderRows(rows) {
    if (!rows || rows.length === 0) {
      listEl.innerHTML =
        '<p class="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">No records for this filter.</p>';
      return;
    }
    const stats = subjectStats(rows);
    const statsHtml =
      stats.length > 0
        ? `<div class="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-4">
        <h3 class="text-xs font-semibold uppercase tracking-wide text-slate-500">Subject attendance (this result set)</h3>
        <ul class="mt-3 flex flex-wrap gap-2">
          ${stats
            .map(
              (x) => `<li class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm">
            <span class="font-medium text-slate-900">${esc(x.subject)}</span>
            <span class="text-slate-500"> · </span>
            <span class="tabular-nums font-semibold text-indigo-700">${x.pct.toFixed(1)}%</span>
            <span class="text-slate-400"> (${x.present}/${x.total})</span>
          </li>`
            )
            .join("")}
        </ul>
      </div>`
        : "";
    listEl.innerHTML = `
      <div class="overflow-hidden rounded-xl border border-slate-200/80">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-cyan-50/30">
              <th class="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Student ID</th>
              <th class="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Date</th>
              <th class="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Subject</th>
              <th class="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            </tr>
          </thead>
          <tbody class="bg-white">
            ${rows
              .map(
                (r) => `<tr class="border-b border-slate-100 transition-colors hover:bg-indigo-50/30">
              <td class="px-4 py-3.5 text-slate-700">${r.studentId}</td>
              <td class="px-4 py-3.5 text-slate-600">${esc(formatRowDate(r.date))}</td>
              <td class="px-4 py-3.5 text-slate-700">${esc(r.subject ?? "—")}</td>
              <td class="px-4 py-3.5">
                <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                  r.status === "PRESENT"
                    ? "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/60"
                    : "bg-rose-100 text-rose-800 ring-1 ring-rose-200/60"
                }">${r.status}</span>
              </td>
            </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
      ${statsHtml}
    `;
  }

  attForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(attForm);
    try {
      await api.markAttendance({
        studentId: Number(fd.get("studentId")),
        date: fd.get("date"),
        subject: fd.get("subject"),
        status: fd.get("status"),
      });
      showToast("Attendance saved");
    } catch (err) {
      showToast(err.message, true);
    }
  });

  root.querySelector("#btnLoadStudent").addEventListener("click", async () => {
    const id = root.querySelector("#filterStudent").value;
    if (!id) {
      showToast("Pick a student", true);
      return;
    }
    const subj = root.querySelector("#filterSubject").value;
    try {
      const rows = await api.getAttendanceByStudent(Number(id), subj || undefined);
      renderRows(rows);
    } catch (err) {
      showToast(err.message, true);
    }
  });

  root.querySelector("#btnLoadDate").addEventListener("click", async () => {
    const d = root.querySelector("#filterDate").value;
    if (!d) {
      showToast("Pick a date", true);
      return;
    }
    const subj = root.querySelector("#filterSubject").value;
    try {
      const rows = await api.getAttendanceByDate(d, subj || undefined);
      renderRows(rows);
    } catch (err) {
      showToast(err.message, true);
    }
  });

  listEl.innerHTML =
    '<p class="text-sm text-slate-500">Use filters above to load attendance.</p>';
}
