import { Check } from "lucide-react";
import { ORDER_LIFECYCLE_STEPS, type OrderStatus } from "../lib/types";

export function ProgressTimeline({ status }: { status: OrderStatus }) {
  const activeIndex = ORDER_LIFECYCLE_STEPS.findIndex((s) => s.status === status);
  const isSideState = status === "cancelled" || status === "disputed";

  return (
    <ol className="space-y-2" aria-label="Order progress">
      {ORDER_LIFECYCLE_STEPS.map((step, index) => {
        const done = !isSideState && activeIndex > index;
        const current = !isSideState && activeIndex === index;
        return (
          <li key={step.status} className="flex items-center gap-3">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border text-xs font-semibold ${
                done
                  ? "border-primary bg-primary text-white"
                  : current
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border-strong bg-canvas text-ink-muted"
              }`}
              aria-hidden
            >
              {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </span>
            <span
              className={`text-base ${
                current
                  ? "font-semibold text-ink"
                  : done
                    ? "font-medium text-ink"
                    : "text-ink-muted"
              }`}
            >
              {step.label}
              {current ? " (current)" : ""}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
