import { ArrowRight, FileText, Lock, ShieldCheck, Store, User } from "lucide-react";
import { Link } from "react-router-dom";

export function LandingScreen() {
  return (
    <div className="min-h-dvh bg-canvas px-4 py-8 text-ink sm:px-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="flex items-center justify-between border-b border-border-ticket pb-4">
          <div className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" aria-hidden />
            <span className="text-xl font-bold">PressPoint</span>
          </div>
          <Link to="/login" className="btn-secondary min-h-[40px] px-3 py-1.5 text-sm">
            <Lock className="h-4 w-4" aria-hidden />
            <span>Sign in</span>
          </Link>
        </header>

        <section className="ticket-card overflow-hidden">
          <div className="p-5">
            <p className="text-sm font-medium text-ink-muted">Phase 1 · Design tokens &amp; clickable screens</p>
            <h1 className="mt-1 text-2xl font-bold leading-snug text-ink">
              Campus laundry tracking built on clear claim tickets
            </h1>
            <p className="mt-2 text-base text-ink-muted">
              No item goes missing without a record, and no order is late without everyone knowing.
              Pick a role below to click through the screen layout.
            </p>
          </div>
          <div className="ticket-divider" />
          <div className="grid gap-3 p-5 sm:grid-cols-3">
            <Link
              to="/student"
              className="flex min-h-[72px] flex-col justify-between rounded border border-border-strong bg-canvas p-4 hover:border-primary hover:bg-primary-soft"
            >
              <div className="flex items-center gap-2 font-semibold text-ink">
                <User className="h-5 w-5 text-primary" aria-hidden />
                <span>Student</span>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-sm text-primary">
                Open screens <ArrowRight className="h-4 w-4" aria-hidden />
              </span>
            </Link>

            <Link
              to="/operator"
              className="flex min-h-[72px] flex-col justify-between rounded border border-border-strong bg-canvas p-4 hover:border-primary hover:bg-primary-soft"
            >
              <div className="flex items-center gap-2 font-semibold text-ink">
                <Store className="h-5 w-5 text-primary" aria-hidden />
                <span>Operator</span>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-sm text-primary">
                Open screens <ArrowRight className="h-4 w-4" aria-hidden />
              </span>
            </Link>

            <Link
              to="/admin"
              className="flex min-h-[72px] flex-col justify-between rounded border border-border-strong bg-canvas p-4 hover:border-primary hover:bg-primary-soft"
            >
              <div className="flex items-center gap-2 font-semibold text-ink">
                <ShieldCheck className="h-5 w-5 text-primary" aria-hidden />
                <span>Admin</span>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-sm text-primary">
                Open screens <ArrowRight className="h-4 w-4" aria-hidden />
              </span>
            </Link>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-muted">
          <div className="flex flex-wrap gap-4">
            <Link to="/login" className="hover:text-ink hover:underline">
              Sign in
            </Link>
            <Link to="/signup" className="hover:text-ink hover:underline">
              Student sign up
            </Link>
            <Link to="/invite" className="hover:text-ink hover:underline">
              Accept invite
            </Link>
            <Link to="/reset-password" className="hover:text-ink hover:underline">
              Reset password
            </Link>
            <Link to="/terms" className="hover:text-ink hover:underline">
              Terms &amp; privacy
            </Link>
          </div>
          <p className="font-mono text-xs">No demo data in production code</p>
        </footer>
      </div>
    </div>
  );
}
