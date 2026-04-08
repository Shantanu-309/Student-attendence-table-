import { initToast, showToast } from "./toast.js";
import { renderDashboard } from "./views/dashboard.js";
import { renderStudents } from "./views/students.js";
import { renderAttendance } from "./views/attendance.js";
import { renderPerformance } from "./views/performance.js";
import { renderReport } from "./views/report.js";

const views = {
  dashboard: renderDashboard,
  students: renderStudents,
  attendance: renderAttendance,
  performance: renderPerformance,
  report: renderReport,
};

const NAV_IDLE =
  "nav-link block rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 transition-all duration-200 hover:bg-indigo-50 hover:text-indigo-700 md:inline-block";
const NAV_ACTIVE =
  "nav-link nav-active block rounded-full px-4 py-2.5 text-sm font-semibold text-indigo-800 transition-all duration-200 bg-gradient-to-r from-indigo-100 to-violet-100 shadow-sm ring-1 ring-indigo-200/60 md:inline-block";

const app = document.getElementById("app");
const navList = document.getElementById("navList");
const navToggle = document.getElementById("navToggle");
const toastEl = document.getElementById("toast");
initToast(toastEl);

function setActiveNav(id) {
  document.querySelectorAll(".nav-link").forEach((a) => {
    const on = a.dataset.nav === id;
    a.className = on ? NAV_ACTIVE : NAV_IDLE;
  });
}

async function navigate(id) {
  const render = views[id];
  if (!render) return;
  app.classList.remove("animate-fade-in");
  void app.offsetWidth;
  app.classList.add("animate-fade-in");
  app.innerHTML =
    '<p class="text-slate-500 text-sm animate-pulse">Loading…</p>';
  setActiveNav(id);
  try {
    await render(app);
  } catch (e) {
    app.innerHTML = `<p class="rounded-2xl border border-red-100 bg-red-50/80 px-6 py-8 text-center text-red-800">${escapeHtml(e.message || "Something went wrong")}</p>`;
    showToast(e.message || "Error", true);
  }
  if (navList && window.matchMedia("(max-width: 767px)").matches) {
    navList.classList.add("hidden");
    navList.classList.remove("flex");
  }
  if (navToggle) navToggle.setAttribute("aria-expanded", "false");
}

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

document.querySelectorAll("[data-nav]").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    const id = el.dataset.nav;
    if (id) navigate(id);
  });
});

if (navToggle && navList) {
  navToggle.addEventListener("click", () => {
    const opening = navList.classList.contains("hidden");
    navList.classList.toggle("hidden", !opening);
    navList.classList.toggle("flex", opening);
    navToggle.setAttribute("aria-expanded", opening ? "true" : "false");
  });
}

navigate("dashboard");
