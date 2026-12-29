import {
  AlertTriangle,
  KeyRound,
  ScrollText,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { ScreenStateFrame } from "../../components/StateViews";
import { formatKobo } from "../../lib/money";
import type { ViewState } from "../../lib/types";

export function AdminOverviewScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">Overview</h1>
      <ScreenStateFrame
        state={viewState}
        emptyTitle="No campus activity yet"
        emptyDescription="Approve an operator and open campus bookings to track orders, on-time rate, disputes, and platform fees."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { label: "Orders", value: "0" },
            { label: "On-time rate", value: "—" },
            { label: "Open disputes", value: "0" },
            { label: "Repeat customers", value: "0" },
            { label: "Platform fees", value: formatKobo(0) },
          ].map((m) => (
            <div key={m.label} className="ticket-card p-3">
              <p className="text-sm text-ink-muted">{m.label}</p>
              <p className="mono-code mt-1 text-xl font-semibold text-ink">{m.value}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-ink-muted">
          All metrics compute dynamically from PostgreSQL orders in Phase 4. No hardcoded demo figures.
        </p>
      </ScreenStateFrame>
    </div>
  );
}

export function AdminOperatorsScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-ink">Operators</h1>
        <button type="button" className="btn-primary">
          <UserPlus className="h-4 w-4" aria-hidden />
          <span>Invite operator</span>
        </button>
      </div>
      <ScreenStateFrame
        state={viewState}
        emptyTitle="No operators invited yet"
        emptyDescription="Operator accounts are invite-only. Send an invite token to onboard a laundry shop."
      >
        <section className="ticket-card flex items-start gap-3 p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
          <p className="text-sm text-ink-muted">
            Approve, suspend, and review operator profiles once connected to the Phase 2 API.
          </p>
        </section>
      </ScreenStateFrame>
    </div>
  );
}

export function AdminUsersScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">Users</h1>
      <ScreenStateFrame
        state={viewState}
        emptyTitle="No users found"
        emptyDescription="Registered students, operators, and admins appear here."
      >
        <section className="ticket-card space-y-3 p-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" aria-hidden />
            <h2 className="text-lg font-semibold text-ink">Directory &amp; password resets</h2>
          </div>
          <p className="text-sm text-ink-muted">
            Admins issue single-use expiring password reset codes directly from this screen in Phase 2.
          </p>
          <button type="button" className="btn-secondary">
            <KeyRound className="h-4 w-4" aria-hidden />
            <span>Issue reset code</span>
          </button>
        </section>
      </ScreenStateFrame>
    </div>
  );
}

export function AdminDisputesScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">Disputes</h1>
      <ScreenStateFrame
        state={viewState}
        emptyTitle="No open disputes"
        emptyDescription="When a student or operator flags a problem, it appears here with the full append-only order history."
      >
        <section className="ticket-card flex items-start gap-3 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden />
          <p className="text-sm text-ink-muted">
            Dispute resolution queue connects to <code className="font-mono text-xs">/api/v1/admin/disputes</code> in Phase 4.
          </p>
        </section>
      </ScreenStateFrame>
    </div>
  );
}

export function AdminSettingsScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">Settings</h1>
      <ScreenStateFrame
        state={viewState}
        emptyTitle="Settings unavailable"
        emptyDescription="Platform settings load from the singleton `platform_settings` table."
      >
        <form className="ticket-card space-y-4 p-4" onSubmit={(e) => e.preventDefault()}>
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" aria-hidden />
            <h2 className="text-lg font-semibold text-ink">Platform configuration</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="set-fee" className="field-label">Platform fee (kobo)</label>
              <input id="set-fee" className="field-input mono-code" type="number" defaultValue={15000} />
              <p className="mt-1 text-xs text-ink-muted">15000 = {formatKobo(15000)}</p>
            </div>
            <div>
              <label htmlFor="set-window" className="field-label">Dispute window (hours)</label>
              <input id="set-window" className="field-input mono-code" type="number" defaultValue={24} />
            </div>
            <div>
              <label htmlFor="set-retention" className="field-label">Photo retention (days)</label>
              <input id="set-retention" className="field-input mono-code" type="number" defaultValue={30} />
            </div>
          </div>
          <p className="text-sm text-ink-muted">
            Hostel pickup rules, support contact, NDPA 2023 privacy notice, and liability terms placeholder are also managed here.
          </p>
          <button type="submit" className="btn-primary">
            <span>Save settings</span>
          </button>
        </form>
      </ScreenStateFrame>
    </div>
  );
}

export function AdminAuditLogScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">Audit log</h1>
      <ScreenStateFrame
        state={viewState}
        emptyTitle="No audit events yet"
        emptyDescription="Every sensitive admin, auth, and dispute action is recorded permanently (append-only)."
      >
        <section className="ticket-card flex items-start gap-3 p-4">
          <ScrollText className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
          <p className="text-sm text-ink-muted">
            Protected by PostgreSQL triggers blocking UPDATE, DELETE, and TRUNCATE on <code className="font-mono text-xs">audit_logs</code>, and restricted permissions for the app database user.
          </p>
        </section>
      </ScreenStateFrame>
    </div>
  );
}
