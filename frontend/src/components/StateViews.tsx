import { AlertCircle, Inbox, Loader2, RefreshCw, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import type { ViewState } from "../lib/types";

export function OfflineBanner({ note }: { note?: string }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded border border-warning/40 bg-warning-soft p-3 text-base text-warning"
    >
      <WifiOff className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">You are offline</p>
        <p className="text-sm text-ink">
          {note ??
            "Changes cannot reach the server right now. Drafts stay saved on this device until you reconnect."}
        </p>
      </div>
    </div>
  );
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="ticket-card flex items-center justify-center gap-3 p-8 text-ink-muted">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      <span className="text-base">{label}</span>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="ticket-card flex flex-col items-start gap-3 p-6">
      <div className="flex items-center gap-2 text-ink-muted">
        <Inbox className="h-5 w-5 shrink-0" aria-hidden />
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
      </div>
      <p className="text-base text-ink-muted">{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({
  title = "Could not load this screen",
  description = "Check your connection and try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded border border-danger bg-danger-soft p-5"
    >
      <div className="flex items-center gap-2 text-danger">
        <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      <p className="text-base text-ink">{description}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary">
          <RefreshCw className="h-4 w-4" aria-hidden />
          <span>Try again</span>
        </button>
      )}
    </div>
  );
}

/**
 * Wraps any screen body with consistent loading, empty, error, and offline states.
 */
export function ScreenStateFrame({
  state,
  emptyTitle,
  emptyDescription,
  emptyAction,
  onRetry,
  offlineNote,
  children,
}: {
  state: ViewState;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
  onRetry?: () => void;
  offlineNote?: string;
  children: ReactNode;
}) {
  if (state === "loading") return <LoadingState />;
  if (state === "error") return <ErrorState onRetry={onRetry} />;
  if (state === "empty") {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }
  return (
    <div className="space-y-4">
      {state === "offline" && <OfflineBanner note={offlineNote} />}
      {children}
    </div>
  );
}
