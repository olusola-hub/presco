export type OrderStatus =
  | "booked"
  | "received"
  | "count_confirmed"
  | "washing"
  | "ready"
  | "collected"
  | "completed"
  | "cancelled"
  | "disputed";

export const ORDER_LIFECYCLE_STEPS: { status: OrderStatus; label: string }[] = [
  { status: "booked", label: "Booked" },
  { status: "received", label: "Received" },
  { status: "count_confirmed", label: "Count confirmed" },
  { status: "washing", label: "Washing" },
  { status: "ready", label: "Ready" },
  { status: "collected", label: "Collected" },
  { status: "completed", label: "Completed" },
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  booked: "Booked",
  received: "Received",
  count_confirmed: "Count confirmed",
  washing: "Washing",
  ready: "Ready",
  collected: "Collected",
  completed: "Completed",
  cancelled: "Cancelled",
  disputed: "Disputed",
};

export type ViewState = "ready" | "loading" | "empty" | "error" | "offline";
