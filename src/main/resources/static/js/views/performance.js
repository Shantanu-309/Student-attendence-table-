import * as api from "../api.js";
import { showToast } from "../toast.js";
import { SUBJECTS } from "../subjects.js";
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
        `<option value="${s.id}" ${String(s.id) === String(selectedId) ? "selected" : ""}>${esc(s.name)}</option>`
    )
    .join("")}`;
}

function optionsSubjects(selected) {
  return SUBJECTS.map(
    (s) => `<option value="${esc(s)}" ${s === selected ? "selected" : ""}>${esc(s)}</option>`
  ).join("");
}

const miniCard =
  "rounded-xl border border-slate-200/80 bg-gradient-to-br from-white to-violet-50/40 p-4 shadow-sm transition-all duration-200 hover:border-indigo-200/60 hover:shadow-md";

export async function renderPerformance(root) {
  const students = await api.getStudents();
  let records = [];

  root.innerHTML = `
    <div class="mb-10">
      <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900">Performance</h1>
      <p class="mt-2 text-slate-600">Marks per student and subject — choose subject, then enter or load marks.</p>
    </div>
    <div class="grid gap-8 lg:grid-cols-2">
      <section class="${section}">
        <h2 class="font-display text-lg font-semibold text-slate-900">Enter marks</h2>
        <form id="perfForm" class="mt-6 space-y-4">
          <div>
            <label class="${label}" for="pStudent">Student</label>
            <select class="${input}" id="pStudent" name="studentId" required>${optionsStudents(students, "")}</select>
          </div>
          <div>
            <label class="${label}" for="pSubject">Subject</label>
            <select class="${input}" id="pSubject" name="subject" required>${optionsSubjects(SUBJECTS[0])}</select>
          </div>
          <div>
            <label class="${label}" for="pMid">Mid-term</label>
            <input class="${input}" id="pMid" name="midMarks" type="number" step="0.01" min="0" max="100" required />
          </div>
          <div>
            <label class="${label}" for="pFinal">Final</label>
            <input class="${input}" id="pFinal" name="finalMarks" type="number" step="0.01" min="0" max="100" required />
          </div>
          <div>
            <label class="${label}" for="pPrac">Practical</label>
            <input class="${input}" id="pPrac" name="practicalMarks" type="number" step="0.01" min="0" max="100" required />
          </div>
          <div class="flex flex-wrap gap-3 pt-2">
            <button type="submit" class="${btnPrimary}">Save marks</button>
            <button type="button" class="${btnGhost}" id="btnLoadPerf">Load saved</button>
          </div>
        </form>
      </section>
      <section class="${section}">
        <h2 class="font-display text-lg font-semibold text-slate-900">Current record</h2>
        <div id="perfCard" class="mt-6"></div>
      </section>
    </div>
  `;

  const perfCard = root.querySelector("#perfCard");
  const form = root.querySelector("#perfForm");

  function getSelectedSubject() {
    return root.querySelector("#pSubject").value;
  }

  function applyFormFromRecords() {
    const subj = getSelectedSubject();
    const p = records.find((r) => r.subject === subj);
    root.querySelector("#pMid").value = p && p.midMarks != null ? p.midMarks : "";
    root.querySelector("#pFinal").value = p && p.finalMarks != null ? p.finalMarks : "";
    root.querySelector("#pPrac").value = p && p.practicalMarks != null ? p.practicalMarks : "";
  }

  function showPerf() {
    const id = root.querySelector("#pStudent").value;
    const subj = getSelectedSubject();
    if (!id) {
      perfCard.innerHTML =
        '<p class="text-sm text-slate-500">Select a student to load marks.</p>';
      return;
    }
    const p = records.find((r) => r.subject === subj);
    if (!p) {
      perfCard.innerHTML = `<p class="text-sm text-slate-500">No marks for <span class="font-medium text-slate-700">${esc(
        subj
      )}</span> yet. Enter scores and save.</p>`;
      return;
    }
    let extra = "";
    if (records.length > 1) {
      extra = `<p class="mt-4 text-xs text-slate-500">This student has ${records.length} subject records. Use the subject dropdown to view another.</p>`;
    }
    perfCard.innerHTML = `
      <p class="mb-3 text-sm text-slate-600">Subject: <span class="font-semibold text-slate-900">${esc(p.subject)}</span></p>
      <div class="grid gap-3 sm:grid-cols-3">
        <div class="${miniCard}">
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Mid-term</p>
          <p class="mt-2 font-display text-2xl font-bold text-slate-900">${p.midMarks}</p>
        </div>
        <div class="${miniCard}">
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Final</p>
          <p class="mt-2 font-display text-2xl font-bold text-slate-900">${p.finalMarks}</p>
        </div>
        <div class="${miniCard}">
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Practical</p>
          <p class="mt-2 font-display text-2xl font-bold text-slate-900">${p.practicalMarks}</p>
        </div>
      </div>
      ${extra}
    `;
  }

  async function loadSelected() {
    const id = root.querySelector("#pStudent").value;
    if (!id) {
      records = [];
      showPerf();
      return;
    }
    try {
      const list = await api.getPerformanceList(Number(id));
      records = Array.isArray(list) ? list : [];
      applyFormFromRecords();
      showPerf();
    } catch (e) {
      showToast(e.message, true);
    }
  }

  root.querySelector("#btnLoadPerf").addEventListener("click", loadSelected);
  root.querySelector("#pStudent").addEventListener("change", loadSelected);
  root.querySelector("#pSubject").addEventListener("change", () => {
    applyFormFromRecords();
    showPerf();
  });

  function parseMark(raw, label) {
    const t = String(raw ?? "").trim();
    if (t === "") {
      showToast(`${label} is required`, true);
      return null;
    }
    const n = Number(t);
    if (Number.isNaN(n)) {
      showToast(`${label} must be a number`, true);
      return null;
    }
    if (n < 0 || n > 100) {
      showToast(`${label} must be between 0 and 100`, true);
      return null;
    }
    return n;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const mid = parseMark(fd.get("midMarks"), "Mid-term");
    const fin = parseMark(fd.get("finalMarks"), "Final");
    const prac = parseMark(fd.get("practicalMarks"), "Practical");
    if (mid == null || fin == null || prac == null) return;
    try {
      await api.savePerformance({
        studentId: Number(fd.get("studentId")),
        subject: fd.get("subject"),
        midMarks: mid,
        finalMarks: fin,
        practicalMarks: prac,
      });
      showToast("Marks saved");
      await loadSelected();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  perfCard.innerHTML =
    '<p class="text-sm text-slate-500">Select a student to load marks.</p>';
}
