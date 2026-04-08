import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

const navClass = ({ isActive }) =>
  isActive
    ? "block rounded-full px-4 py-2.5 text-sm font-semibold text-indigo-800 transition-all duration-200 bg-gradient-to-r from-indigo-100 to-violet-100 shadow-sm ring-1 ring-indigo-200/60 md:inline-block"
    : "block rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 transition-all duration-200 hover:bg-indigo-50 hover:text-indigo-700 md:inline-block";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/students", label: "Students" },
  { to: "/attendance", label: "Attendance" },
  { to: "/performance", label: "Performance" },
  { to: "/report", label: "Report" },
];

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col min-h-full bg-gradient-to-br from-slate-50 via-indigo-50/30 to-cyan-50/40 font-sans text-slate-800">
      <header className="sticky top-0 z-40 border-b border-indigo-100/80 bg-white/75 backdrop-blur-md shadow-sm shadow-indigo-500/5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 md:px-5">
          <NavLink
            to="/dashboard"
            className="group flex items-center gap-3 rounded-xl pr-2 transition-transform duration-200 hover:scale-[1.02]"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/30 ring-2 ring-white"
              aria-hidden
            >
              <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M12 14l9-5-9-5-9 5 9 5z" />
                <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-slate-900">School Tracker</span>
          </NavLink>
          <nav className="relative flex w-full flex-col md:w-auto md:flex-row md:items-center" aria-label="Main">
            <button
              type="button"
              className="mb-2 flex h-11 w-11 items-center justify-center self-end rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm md:hidden"
              aria-expanded={menuOpen}
              aria-label="Menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <ul
              className={`w-full flex-col gap-1 rounded-2xl border border-slate-200/80 bg-white/90 p-2 shadow-card md:flex md:w-auto md:flex-row md:border-0 md:bg-transparent md:p-0 md:shadow-none ${
                menuOpen ? "flex" : "hidden md:flex"
              }`}
            >
              {links.map(({ to, label }) => (
                <li key={to}>
                  <NavLink to={to} className={navClass} onClick={() => setMenuOpen(false)}>
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 pb-12 animate-fade-in md:px-5">
        <Outlet />
      </main>
    </div>
  );
}
