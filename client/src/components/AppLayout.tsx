import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearToken, clearUser, getUser } from "../lib/authStore";

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `px-3 py-2 rounded-lg text-sm transition-colors ${
          isActive
            ? "bg-teal-500/20 text-teal-200 border border-teal-400/40"
            : "text-slate-300 hover:bg-slate-800/70"
        }`
      }
    >
      {label}
    </NavLink>
  );
}

export function AppLayout() {
  const user = getUser();
  const nav = useNavigate();

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-10 border-b border-slate-700/70 bg-slate-950/65 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <Link to="/dashboard" className="font-semibold tracking-tight">
            Team Task Manager
          </Link>
          <nav className="flex items-center gap-2">
            <NavItem to="/dashboard" label="Dashboard" />
            <NavItem to="/projects" label="Projects" />
            <NavItem to="/tasks" label="Task Board" />
          </nav>
          <div className="flex items-center gap-3">
            <div className="text-xs text-slate-300 hidden sm:block">
              <div className="font-medium">{user?.name || "—"}</div>
              <div className="text-slate-400">{user?.role || ""}</div>
            </div>
            <button
              onClick={() => {
                clearToken();
                clearUser();
                nav("/login");
              }}
              className="px-3 py-2 rounded-lg text-sm bg-violet-600/90 hover:bg-violet-500 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

