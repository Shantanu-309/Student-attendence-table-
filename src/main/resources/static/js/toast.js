let toastEl;
let toastTimer;

const BASE =
  "fixed bottom-6 right-6 z-[100] max-w-sm rounded-2xl px-5 py-3 text-sm font-medium shadow-2xl transition-all duration-300 ";
const OK = BASE + "bg-slate-900 text-white shadow-slate-900/30 ";
const ERR = BASE + "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-red-500/25 ";
const VISIBLE = "opacity-100 translate-y-0 pointer-events-auto";
const HIDDEN = "opacity-0 translate-y-2 pointer-events-none";

export function initToast(el) {
  toastEl = el;
  toastEl.className = OK + HIDDEN;
}

export function showToast(message, isError = false) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.className = (isError ? ERR : OK) + VISIBLE;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.className = (isError ? ERR : OK) + HIDDEN;
  }, 4200);
}
