import * as api from "../api.js";
import { showToast } from "../toast.js";
import { tw } from "../ui/presets.js";

const input = tw.input + " placeholder:text-slate-400";
const { label, btnPrimary } = tw;
const section = tw.sectionHover;

function row(s) {
  return `<tr class="border-b border-slate-100 transition-colors duration-200 hover:bg-indigo-50/40">
    <td class="px-4 py-3.5 text-sm font-medium text-slate-800">${escape(s.name)}</td>
    <td class="px-4 py-3.5 text-sm text-slate-600">${escape(s.class)}</td>
    <td class="px-4 py-3.5 text-sm text-slate-600">${escape(s.section)}</td>
    <td class="px-4 py-3.5 text-sm text-slate-400">#${s.id}</td>
  </tr>`;
}

function escape(t) {
  const d = document.createElement("div");
  d.textContent = t ?? "";
  return d.innerHTML;
}

export async function renderStudents(root) {
  root.innerHTML = `
    <div class="mb-10">
      <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900">Students</h1>
      <p class="mt-2 text-slate-600">Add students and browse the directory.</p>
    </div>
    <div class="grid gap-8 lg:grid-cols-2">
      <section class="${section}">
        <h2 class="font-display text-lg font-semibold text-slate-900">Add student</h2>
        <form id="studentForm" class="mt-6 space-y-4">
          <div>
            <label class="${label}" for="sName">Name</label>
            <input class="${input}" id="sName" name="name" required autocomplete="name" />
          </div>
          <div>
            <label class="${label}" for="sClass">Class</label>
            <input class="${input}" id="sClass" name="class" required />
          </div>
          <div>
            <label class="${label}" for="sSection">Section</label>
            <input class="${input}" id="sSection" name="section" required />
          </div>
          <div class="pt-2">
            <button type="submit" class="${btnPrimary}">Save student</button>
          </div>
        </form>
      </section>
      <section class="${section}">
        <h2 class="font-display text-lg font-semibold text-slate-900">Directory</h2>
        <div id="studentTableMount" class="mt-6"></div>
      </section>
    </div>
  `;

  const mount = root.querySelector("#studentTableMount");
  const form = root.querySelector("#studentForm");

  async function refresh() {
    const list = await api.getStudents();
    if (list.length === 0) {
      mount.innerHTML =
        '<p class="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 py-10 text-center text-sm text-slate-500">No students yet.</p>';
      return;
    }
    mount.innerHTML = `
      <div class="overflow-hidden rounded-xl border border-slate-200/80">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-indigo-50/40">
              <th class="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Name</th>
              <th class="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Class</th>
              <th class="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Section</th>
              <th class="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">ID</th>
            </tr>
          </thead>
          <tbody class="bg-white">${list.map(row).join("")}</tbody>
        </table>
      </div>
    `;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    try {
      await api.createStudent({
        name: fd.get("name").trim(),
        class: fd.get("class").trim(),
        section: fd.get("section").trim(),
      });
      form.reset();
      showToast("Student saved");
      await refresh();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  await refresh();
}
