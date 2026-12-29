import type { ReactNode } from "react";
import type { OrderStatus } from "../lib/types";
import { StatusBadge } from "./StatusBadge";

interface LaundryTicketProps {
  tagCode: string;
  ticketNumber: string;
  status: OrderStatus;
  dueLabel: string;
  summaryLine: string;
  meta?: { label: string; value: string }[];
  footer?: ReactNode;
}

/**
 * Signature claim-ticket component for PressPoint orders.
 * Uses monospace tag codes, thin borders, dashed divider, and a plain status line.
 */
export function LaundryTicket({
  tagCode,
  ticketNumber,
  status,
  dueLabel,
  summaryLine,
  meta = [],
  footer,
}: LaundryTicketProps) {
  return (
    <article className="ticket-card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink-muted">Bag tag</p>
          <p className="mono-code text-2xl font-semibold leading-tight text-ink">
            {tagCode}
          </p>
          <p className="mono-code mt-0.5 text-sm text-ink-muted">
            Ticket {ticketNumber}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="ticket-divider" />

      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-base font-semibold text-ink">{summaryLine}</p>
          <p className="text-sm text-ink-muted">{dueLabel}</p>
        </div>

        {meta.length > 0 && (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border-ticket pt-3 text-sm">
            {meta.map((item) => (
              <div key={item.label}>
                <dt className="text-ink-muted">{item.label}</dt>
                <dd className="font-medium text-ink">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {footer && <div className="pt-2">{footer}</div>}
      </div>
    </article>
  );
}
