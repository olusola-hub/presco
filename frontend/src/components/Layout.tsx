import {
  AlertTriangle,
  Banknote,
  CalendarDays,
  ClipboardList,
  Clock,
  FileText,
  Home,
  LayoutDashboard,
  PlusCircle,
  ScrollText,
  Settings,
  ShieldCheck,
  Store,
  Tag,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import type { ViewState } from "../lib/types";

export type AppRole = "student" | "operator" | "admin";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_BY_ROLE: Record<AppRole, NavItem[]> = {
  student: [
    { to: "/student", label: "Home", icon: Home, end: true },
    { to: "/student/book", label: "Book", icon: PlusCircle },
    { to: "/student/history", label: "History", icon: Clock },
    { to: "/student/profile", label: "Profile", icon: User },
  ],
  operator: [
    { to: "/operator", label: "Today", icon: ClipboardList, end: true },
    { to: "/operator/intake", label: "Intake", icon: Tag },
    { to: "/operator/schedule", label: "Schedule", icon: CalendarDays },
    { to: "/operator/earnings", label: "Earnings", icon: Banknote },
    { to: "/operator/profile", label: "Shop", icon: Store },
  ],
  admin: [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/admin/operators", label: "Operators", icon: ShieldCheck },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/disputes", label: "Disputes", icon: AlertTriangle },
    { to: "/admin/settings", label: "Settings", icon: Settings },
    { to: "/admin/audit", label: "Audit log", icon: ScrollText },
  ],
};

const ROLE_LABELS: Record<AppRole, string> = {
  student: "Student",
  operator: "Operator",
  admin: "Admin",
};

const STATE_OPTIONS: { value: ViewState; label: string }[] = [
  { value: "ready", label: "Layout" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
  { value: "offline", label: "Offline" },
];

export function AppShell({
  role,
  viewState,
  onViewStateChange,
  children,
}: {
  role: AppRole;
  viewState: ViewState;
  onViewStateChange: (state: ViewState) => void;
  children: ReactNode;
}) {
  const navItems = NAV_BY_ROLE[role];
  const location = useLocation();
  // Mobile bottom nav shows at most 5 items cleanly at 360px
  const mobileItems = navItems.slice(0, 5);

  return (
    <div className="min-h-dvh bg-canvas text-ink lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-border-ticket lg:bg-surface">
        <div className="flex items-center justify-between border-b border-border-ticket px-5 py-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-ink">
            <FileText className="h-5 w-5 text-primary" aria-hidden />
            <span>PressPoint</span>
          </Link>
          <span className="rounded border border-border-strong bg-canvas px-2 py-0.5 text-xs font-semibold text-ink-muted">
            {ROLE_LABELS[role]}
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label={`${ROLE_LABELS[role]} navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center gap-3 rounded px-3 py-2 text-base font-medium transition-colors ${
                    isActive
                      ? "bg-primary-soft text-primary"
                      : "text-ink-muted hover:bg-canvas hover:text-ink"
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-border-ticket p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Switch workspace
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(["student", "operator", "admin"] as AppRole[]).map((r) => (
              <Link
                key={r}
                to={`/${r}`}
                className={`inline-flex min-h-[36px] items-center rounded border px-2.5 text-sm font-medium ${
                  role === r
                    ? "border-primary bg-primary text-white"
                    : "border-border-strong bg-canvas text-ink hover:bg-surface"
                }`}
              >
                {ROLE_LABELS[r]}
              </Link>
            ))}
          </div>
          <Link
            to="/login"
            className="mt-3 flex min-h-[44px] items-center text-sm font-medium text-ink-muted underline-offset-2 hover:text-ink hover:underline"
          >
            Auth screens
          </Link>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-h-dvh flex-1 flex-col lg:pl-64">
        {/* Top bar (mobile header + subtle desktop state bar) */}
        <header className="sticky top-0 z-20 border-b border-border-ticket bg-surface px-4 py-3 lg:px-8">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 lg:hidden">
              <Link to="/" className="flex items-center gap-1.5 text-base font-bold text-ink">
                <FileText className="h-5 w-5 text-primary" aria-hidden />
                <span>PressPoint</span>
              </Link>
              <span className="rounded border border-border-strong bg-canvas px-1.5 py-0.5 text-xs font-semibold text-ink-muted">
                {ROLE_LABELS[role]}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:w-full lg:justify-between">
              <p className="hidden text-sm text-ink-muted lg:block">
                Phase 1 clickable shell · <span className="font-mono text-xs">{location.pathname}</span>
              </p>
              <div
                className="flex flex-wrap items-center gap-1"
                role="group"
                aria-label="Preview screen state"
              >
                {STATE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={viewState === opt.value}
                    onClick={() => onViewStateChange(opt.value)}
                    className={`min-h-[32px] rounded border px-2 text-xs font-medium ${
                      viewState === opt.value
                        ? "border-primary bg-primary text-white"
                        : "border-border-ticket bg-canvas text-ink-muted hover:text-ink"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {role === "admin" && (
            <div className="mt-2 flex items-center justify-between border-t border-border-ticket pt-2 text-xs lg:hidden">
              <span className="text-ink-muted">Admin extras:</span>
              <Link to="/admin/audit" className="inline-flex min-h-[32px] items-center gap-1 font-semibold text-primary hover:underline">
                <ScrollText className="h-3.5 w-3.5" aria-hidden />
                <span>Audit log</span>
              </Link>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-24 pt-5 lg:px-8 lg:pb-10 lg:pt-6">
          {children}
        </main>

        {/* Mobile bottom navigation */}
        <nav
          className="fixed inset-x-0 bottom-0 z-20 border-t border-border-ticket bg-surface lg:hidden"
          aria-label={`${ROLE_LABELS[role]} mobile navigation`}
        >
          <ul className="grid" style={{ gridTemplateColumns: `repeat(${mobileItems.length}, minmax(0, 1fr))` }}>
            {mobileItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex min-h-[60px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-xs font-medium ${
                        isActive ? "text-primary" : "text-ink-muted"
                      }`
                    }
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
