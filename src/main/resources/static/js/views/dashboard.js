import * as api from "../api.js";

const iconUsers = `<svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
const iconCheck = `<svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
const iconChart = `<svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`;

function fmtPct(n) {
  if (n == null || Number.isNaN(n)) return "—";
  return `${Number(n).toFixed(1)}%`;
}

function fmtMarks(n) {
  if (n == null || Number.isNaN(n)) return "—";
  return Number(n).toFixed(2);
}

function progressBar(pct, gradientClass) {
  const w = Math.max(0, Math.min(100, pct));
  return `
    <div class="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
      <div class="h-full rounded-full bg-gradient-to-r ${gradientClass} transition-all duration-500 ease-out" style="width:${w}%"></div>
    </div>
  `;
}

export async function renderDashboard(root) {
  const students = await api.getStudents();
  const total = students.length;

  let sumAtt = 0;
  let sumAvg = 0;

  if (total > 0) {
    const reports = await Promise.all(students.map((s) => api.getReport(s.id)));
    reports.forEach((r) => {
      sumAtt += Number(r.attendancePercentage ?? 0);
      sumAvg += Number(r.averageMarks ?? 0);
    });
  }

  const overallAtt = total > 0 ? sumAtt / total : null;
  const overallAvg = total > 0 ? sumAvg / total : null;

  const attBar = overallAtt != null ? Number(overallAtt) : 0;
  const marksBar =
    overallAvg != null ? Math.min(100, (Number(overallAvg) / 300) * 100) : 0;

  const cardWrap = (accent, iconBg, icon, title, value, hint, extra) => `
    <div class="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white via-white to-slate-50/80 p-6 shadow-card transition-all duration-300 hover:scale-[1.02] hover:shadow-card-hover">
      <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent} opacity-90"></div>
      <div class="flex items-start justify-between gap-3">
        <div class="flex h-12 w-12 items-center justify-center rounded-xl ${iconBg} text-white shadow-lg transition-transform duration-300 group-hover:scale-105">${icon}</div>
      </div>
      <p class="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">${title}</p>
      <p class="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900">${value}</p>
      <p class="mt-2 text-sm text-slate-500">${hint}</p>
      ${extra || ""}
    </div>
  `;

  root.innerHTML = `
    <div class="mb-10">
      <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Dashboard</h1>
      <p class="mt-2 max-w-2xl text-base text-slate-600">Overview of students, attendance, and performance.</p>
    </div>
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      ${cardWrap(
        "from-indigo-500 to-violet-500",
        "bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-indigo-500/30",
        iconUsers,
        "Total students",
        String(total),
        "Registered in the system",
        ""
      )}
      ${cardWrap(
        "from-cyan-500 to-indigo-500",
        "bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-cyan-500/25",
        iconCheck,
        "Overall attendance",
        fmtPct(overallAtt),
        "Average attendance rate across students",
        total > 0 ? progressBar(attBar, "from-cyan-400 to-indigo-600") : ""
      )}
      ${cardWrap(
        "from-violet-500 to-fuchsia-500",
        "bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-violet-500/25",
        iconChart,
        "Average marks",
        fmtMarks(overallAvg),
        "Mean of report averages (bar vs ~300 max)",
        total > 0 ? progressBar(marksBar, "from-violet-400 to-fuchsia-500") : ""
      )}
    </div>
    ${
      total === 0
        ? `<div class="mt-8 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-cyan-50/50 px-6 py-10 text-center text-slate-600 shadow-glow">
            Add students from the <span class="font-semibold text-indigo-700">Students</span> tab to see live metrics.
          </div>`
        : ""
    }
  `;
}
