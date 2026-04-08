import * as api from "../api.js";
import { showToast } from "../toast.js";
import { tw } from "../ui/presets.js";

const inputSelect = tw.input + " max-w-none sm:max-w-xs";
const { label, section, btnPrimary } = tw;
const statCard =
  "group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white via-indigo-50/20 to-white p-5 shadow-card transition-all duration-300 hover:scale-[1.01] hover:shadow-card-hover";

function esc(t) {
  const d = document.createElement("div");
  d.textContent = t ?? "";
  return d.innerHTML;
}

function optionsStudents(list) {
  return `<option value="">Select student</option>${list
    .map((s) => `<option value="${s.id}">${esc(s.name)}</option>`)
    .join("")}`;
}

function bar(pct, gradient) {
  const w = Math.max(0, Math.min(100, pct));
  return `<div class="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
    <div class="h-full rounded-full bg-gradient-to-r ${gradient} transition-all duration-500" style="width:${w}%"></div>
  </div>`;
}

export async function renderReport(root) {
  const students = await api.getStudents();

  root.innerHTML = `
    <div class="mb-10">
      <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900">Student report</h1>
      <p class="mt-2 text-slate-600">Generate a full summary for one student.</p>
    </div>
    <section class="${section}">
      <div class="flex flex-wrap items-end gap-4">
        <div class="min-w-[200px] flex-1">
          <label class="${label}" for="repStudent">Student</label>
          <select class="${inputSelect}" id="repStudent">${optionsStudents(students)}</select>
        </div>
        <div class="pb-0.5">
          <button type="button" class="${btnPrimary}" id="btnReport">Generate report</button>
        </div>
      </div>
      <div id="reportOut" class="mt-8"></div>
    </section>
  `;

  const out = root.querySelector("#reportOut");

  root.querySelector("#btnReport").addEventListener("click", async () => {
    const id = root.querySelector("#repStudent").value;
    if (!id) {
      showToast("Select a student", true);
      return;
    }
    try {
      const r = await api.getReport(Number(id));
      const st = r.student;
      const attPct = r.attendancePercentage != null ? Number(r.attendancePercentage) : 0;
      const avgNum = r.averageMarks != null ? Number(r.averageMarks) : 0;
      const marksPct = Math.min(100, (avgNum / 300) * 100);
      out.innerHTML = `
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div class="${statCard} sm:col-span-2 lg:col-span-1">
            <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 to-violet-500"></div>
            <h3 class="text-xs font-semibold uppercase tracking-wide text-slate-500">Student</h3>
            <p class="mt-2 font-display text-xl font-bold text-slate-900">${esc(st.name)}</p>
            <p class="mt-1 text-sm text-slate-600">Class ${esc(st.class)} · Section ${esc(st.section)} · ID ${st.id}</p>
          </div>
          <div class="${statCard}">
            <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-500 to-indigo-500"></div>
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Attendance</p>
            <p class="mt-2 font-display text-3xl font-bold text-slate-900">${r.attendancePercentage != null ? r.attendancePercentage + "%" : "—"}</p>
            ${bar(attPct, "from-cyan-400 to-indigo-600")}
          </div>
          <div class="${statCard}">
            <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 to-fuchsia-500"></div>
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Average marks</p>
            <p class="mt-2 font-display text-3xl font-bold text-slate-900">${r.averageMarks ?? "—"}</p>
            ${r.averageMarks != null ? bar(marksPct, "from-violet-400 to-fuchsia-500") : ""}
          </div>
        </div>
        <h2 class="font-display mt-10 text-lg font-semibold text-slate-900">Marks breakdown</h2>
        <div class="mt-4 grid gap-4 sm:grid-cols-3">
          <div class="${statCard}">
            <p class="text-xs font-semibold uppercase text-slate-500">Mid-term</p>
            <p class="mt-2 font-display text-2xl font-bold text-indigo-900">${r.midTermMarks ?? "—"}</p>
          </div>
          <div class="${statCard}">
            <p class="text-xs font-semibold uppercase text-slate-500">Final</p>
            <p class="mt-2 font-display text-2xl font-bold text-indigo-900">${r.finalMarks ?? "—"}</p>
          </div>
          <div class="${statCard}">
            <p class="text-xs font-semibold uppercase text-slate-500">Practical</p>
            <p class="mt-2 font-display text-2xl font-bold text-indigo-900">${r.practicalMarks ?? "—"}</p>
          </div>
        </div>
        <div class="mt-6 grid gap-4 sm:grid-cols-2">
          <div class="${statCard} border-indigo-100 bg-gradient-to-br from-indigo-50/80 to-white">
            <p class="text-xs font-semibold uppercase text-indigo-600">Total marks</p>
            <p class="mt-2 font-display text-3xl font-bold text-slate-900">${r.totalMarks}</p>
          </div>
          <div class="${statCard} border-violet-100 bg-gradient-to-br from-violet-50/60 to-white">
            <p class="text-xs font-semibold uppercase text-violet-600">Average marks</p>
            <p class="mt-2 font-display text-3xl font-bold text-slate-900">${r.averageMarks}</p>
          </div>
        </div>
      `;
    } catch (e) {
      showToast(e.message, true);
    }
  });

  out.innerHTML =
    '<p class="text-sm text-slate-500">Choose a student and generate the report.</p>';
}
