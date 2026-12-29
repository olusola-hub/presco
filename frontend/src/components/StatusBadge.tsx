import {
  AlertTriangle,
  Ban,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  PackageCheck,
  Sparkles,
  Tag,
  WashingMachine,
  type LucideIcon,
} from "lucide-react";
import { ORDER_STATUS_LABELS, type OrderStatus } from "../lib/types";

interface StatusStyle {
  icon: LucideIcon;
  className: string;
}

const STATUS_STYLES: Record<OrderStatus, StatusStyle> = {
  booked: {
    icon: CalendarClock,
    className: "border-border-strong bg-canvas text-ink",
  },
  received: {
    icon: Tag,
    className: "border-warning/40 bg-warning-soft text-warning",
  },
  count_confirmed: {
    icon: ClipboardCheck,
    className: "border-primary/40 bg-primary-soft text-primary",
  },
  washing: {
    icon: WashingMachine,
    className: "border-primary/40 bg-primary-soft text-primary",
  },
  ready: {
    icon: Sparkles,
    className: "border-primary bg-primary text-white",
  },
  collected: {
    icon: PackageCheck,
    className: "border-primary/40 bg-primary-soft text-primary",
  },
  completed: {
    icon: CheckCircle2,
    className: "border-primary/40 bg-primary-soft text-primary",
  },
  cancelled: {
    icon: Ban,
    className: "border-border-strong bg-canvas text-ink-muted",
  },
  disputed: {
    icon: AlertTriangle,
    className: "border-danger bg-danger-soft text-danger",
  },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { icon: Icon, className } = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-sm font-semibold leading-tight ${className}`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      <span>{ORDER_STATUS_LABELS[status]}</span>
    </span>
  );
}
