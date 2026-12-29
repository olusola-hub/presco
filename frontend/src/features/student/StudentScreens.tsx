import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  MessageCircle,
  Phone,
  Shield,
  User,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LaundryTicket } from "../../components/LaundryTicket";
import { ProgressTimeline } from "../../components/ProgressTimeline";
import { ScreenStateFrame } from "../../components/StateViews";
import { StatusBadge } from "../../components/StatusBadge";
import { telLink, whatsappLink } from "../../lib/contact";
import { formatKobo } from "../../lib/money";
import type { ViewState } from "../../lib/types";

export function StudentHomeScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold text-ink">Active order</h1>
        <Link to="/student/book" className="text-sm font-semibold text-primary hover:underline">
          Book new laundry
        </Link>
      </div>

      <ScreenStateFrame
        state={viewState}
        emptyTitle="No active laundry order"
        emptyDescription="When you book a drop-off or pickup, your claim ticket and live status timeline will appear here."
        emptyAction={
          <Link to="/student/book" className="btn-primary">
            <CalendarPlus className="h-4 w-4" aria-hidden />
            <span>Book laundry</span>
          </Link>
        }
      >
        <LaundryTicket
          tagCode="BAG-000"
          ticketNumber="PP-000000"
          status="received"
          dueLabel="Due date loads from order"
          summaryLine="Ticket preview — awaiting real order data"
          meta={[
            { label: "Operator", value: "Assigned operator" },
            { label: "Service", value: "Standard / Express" },
            { label: "Items logged", value: "0 items" },
            { label: "Total", value: formatKobo(0) },
          ]}
          footer={
            <div className="space-y-4">
              <div className="border-t border-border-ticket pt-3">
                <p className="mb-2 text-sm font-semibold text-ink">Order progress</p>
                <ProgressTimeline status="received" />
              </div>
              <Link to="/student/orders/preview" className="btn-primary w-full sm:w-auto">
                <ClipboardCheck className="h-4 w-4" aria-hidden />
                <span>Confirm count</span>
              </Link>
            </div>
          }
        />
      </ScreenStateFrame>
    </div>
  );
}

export function StudentBookScreen({ viewState }: { viewState: ViewState }) {
  const [serviceType, setServiceType] = useState<"standard" | "express">("standard");
  const [fulfilment, setFulfilment] = useState<"dropoff" | "pickup">("dropoff");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const platformFeeKobo = 15000; // Default ₦150; loaded from /meta/public in Phase 2+

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Book laundry</h1>
        <p className="text-base text-ink-muted">Choose an operator, service speed, and time slot.</p>
      </div>

      <ScreenStateFrame
        state={viewState}
        emptyTitle="No operators available yet"
        emptyDescription="Approved campus operators and open slots will appear here once configured by the admin."
      >
        <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
          <section className="ticket-card space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-ink">1. Operator</h2>
              <button type="button" className="btn-secondary min-h-[38px] px-3 py-1 text-sm">
                <MapPin className="h-4 w-4" aria-hidden />
                <span>Show distance</span>
              </button>
            </div>
            <p className="text-sm text-ink-muted">
              Device location is requested only when you tap &ldquo;Show distance&rdquo; and is never stored.
              Optional Leaflet + OpenStreetMap map activates in Phase 5.
            </p>
            <div className="rounded border border-dashed border-border-strong bg-canvas p-4 text-sm text-ink-muted">
              Approved operators with landmarks, hours, price lists, and live on-time rate load from PostgreSQL in Phase 2–3.
            </div>
          </section>

          <section className="ticket-card space-y-4 p-4">
            <h2 className="text-lg font-semibold text-ink">2. Service &amp; hand-off</h2>
            <fieldset className="space-y-2">
              <legend className="field-label">Service speed</legend>
              <div className="grid grid-cols-2 gap-2">
                {(["standard", "express"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setServiceType(opt)}
                    className={`min-h-[44px] rounded border px-3 text-base font-medium capitalize ${
                      serviceType === opt
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border-strong bg-surface text-ink"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="field-label">Drop-off or pickup</legend>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "dropoff", label: "Drop-off" },
                    { id: "pickup", label: "Pickup (hostel rule)" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFulfilment(opt.id)}
                    className={`min-h-[44px] rounded border px-3 text-base font-medium ${
                      fulfilment === opt.id
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border-strong bg-surface text-ink"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-sm text-ink-muted">
                If pickup is not allowed for your hostel, only drop-off or the agreed pickup point is offered.
              </p>
            </fieldset>

            <div>
              <label htmlFor="book-slot" className="field-label">Time slot</label>
              <select id="book-slot" className="field-input" defaultValue="">
                <option value="" disabled>Available slots load with live capacity in Phase 3</option>
              </select>
            </div>
          </section>

          <section className="ticket-card space-y-3 p-4">
            <h2 className="text-lg font-semibold text-ink">3. Fee &amp; terms</h2>
            <div className="flex items-center justify-between border-b border-border-ticket pb-2 text-base">
              <span className="text-ink-muted">Platform fee (flat per order)</span>
              <span className="mono-code font-semibold text-ink">{formatKobo(platformFeeKobo)}</span>
            </div>
            <label className="flex min-h-[44px] cursor-pointer items-start gap-3 pt-1">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-border-strong accent-primary"
              />
              <span className="text-sm text-ink">
                I have read the <Link to="/terms" className="font-medium text-primary underline">liability terms [placeholder]</Link> and privacy notice.
              </span>
            </label>
            <button type="submit" disabled={!acceptedTerms} className="btn-primary w-full sm:w-auto">
              <CalendarPlus className="h-4 w-4" aria-hidden />
              <span>Book time slot</span>
            </button>
          </section>
        </form>
      </ScreenStateFrame>
    </div>
  );
}

export function StudentOrderDetailScreen({ viewState }: { viewState: ViewState }) {
  const { orderId } = useParams();

  return (
    <div className="space-y-5">
      <Link
        to="/student"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        <span>Back to home</span>
      </Link>

      <ScreenStateFrame
        state={viewState}
        emptyTitle="Order not found"
        emptyDescription="This order either does not exist or belongs to another student account."
      >
        <LaundryTicket
          tagCode="BAG-000"
          ticketNumber={orderId ?? "PP-000000"}
          status="ready"
          dueLabel="Due date loads from order"
          summaryLine="Order detail ticket layout"
          meta={[
            { label: "Release code", value: "Shown when ready" },
            { label: "Payment status", value: "Unpaid" },
          ]}
          footer={
            <div className="rounded border border-primary/40 bg-primary-soft p-4">
              <p className="text-sm font-medium text-primary">One-time release code (student only)</p>
              <p className="mono-code mt-1 text-3xl font-semibold tracking-widest text-ink">------</p>
              <p className="mt-1 text-sm text-ink-muted">
                Give this code to the operator when collecting. Verify item count together.
              </p>
            </div>
          }
        />

        <section className="ticket-card space-y-3 p-4">
          <h2 className="text-lg font-semibold text-ink">Item list &amp; photos</h2>
          <p className="text-sm text-ink-muted">
            Recorded items, colours, existing damage notes, and protected valuable-item photos appear here once the operator completes intake.
          </p>
        </section>

        <section className="ticket-card space-y-3 p-4">
          <h2 className="text-lg font-semibold text-ink">Contact operator</h2>
          <div className="flex flex-wrap gap-2">
            <a href={telLink("08000000000")} onClick={(e) => e.preventDefault()} className="btn-secondary">
              <Phone className="h-4 w-4" aria-hidden />
              <span>Call operator</span>
            </a>
            <a
              href={whatsappLink("08000000000", "Hello, checking on my PressPoint laundry ticket.")}
              onClick={(e) => e.preventDefault()}
              className="btn-secondary"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              <span>WhatsApp</span>
            </a>
          </div>
          <p className="text-xs text-ink-muted">Links activate with the assigned operator&apos;s phone number in Phase 2–3.</p>
        </section>

        <section className="ticket-card space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-ink">Event history</h2>
            <span className="text-xs font-medium text-ink-muted">Append-only log</span>
          </div>
          <p className="text-sm text-ink-muted">Every status change, item correction, and confirmation is recorded here permanently.</p>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link to={`/student/orders/${orderId ?? "preview"}/report`} className="btn-danger">
            <AlertTriangle className="h-4 w-4" aria-hidden />
            <span>Report a problem</span>
          </Link>
        </div>
      </ScreenStateFrame>
    </div>
  );
}

export function StudentHistoryScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">History</h1>
      <ScreenStateFrame
        state={viewState}
        emptyTitle="No past orders yet"
        emptyDescription="Completed and cancelled laundry orders will stay listed here for your records."
        emptyAction={
          <Link to="/student/book" className="btn-primary">
            <CalendarPlus className="h-4 w-4" aria-hidden />
            <span>Book laundry</span>
          </Link>
        }
      >
        <div className="ticket-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="mono-code text-base font-semibold text-ink">PP-000000</p>
              <p className="text-sm text-ink-muted">Past order rows load from your account history in Phase 3.</p>
            </div>
            <StatusBadge status="completed" />
          </div>
        </div>
      </ScreenStateFrame>
    </div>
  );
}

export function StudentReportProblemScreen({ viewState }: { viewState: ViewState }) {
  const { orderId } = useParams();

  return (
    <div className="space-y-5">
      <Link
        to={`/student/orders/${orderId ?? "preview"}`}
        className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        <span>Back to order</span>
      </Link>

      <h1 className="text-2xl font-bold text-ink">Report a problem</h1>

      <ScreenStateFrame
        state={viewState}
        emptyTitle="Select an order to report"
        emptyDescription="Open an order ticket first so your report links straight to its event log."
      >
        <form className="ticket-card space-y-4 p-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor="dispute-category" className="field-label">What went wrong?</label>
            <select id="dispute-category" className="field-input" defaultValue="missing_item">
              <option value="missing_item">Missing item</option>
              <option value="damage">Damaged item</option>
              <option value="count_mismatch">Count mismatch</option>
              <option value="late_order">Late order</option>
              <option value="payment">Payment issue</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label htmlFor="dispute-details" className="field-label">Details</label>
            <textarea
              id="dispute-details"
              rows={4}
              className="field-input"
              placeholder="Describe the item tag number, colour, and what happened."
            />
          </div>
          <button type="submit" className="btn-primary w-full sm:w-auto">
            <AlertTriangle className="h-4 w-4" aria-hidden />
            <span>Open dispute</span>
          </button>
          <p className="text-sm text-ink-muted">
            Opening a dispute pauses automatic 24-hour completion until an admin reviews the full event history.
          </p>
        </form>
      </ScreenStateFrame>
    </div>
  );
}

export function StudentProfileScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">Profile</h1>
      <ScreenStateFrame
        state={viewState}
        emptyTitle="Not signed in"
        emptyDescription="Sign in to view your hostel, update your confirmation PIN, and read notifications."
        emptyAction={
          <Link to="/login" className="btn-primary">
            <span>Sign in</span>
          </Link>
        }
      >
        <section className="ticket-card space-y-4 p-4">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" aria-hidden />
            <h2 className="text-lg font-semibold text-ink">Account details</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="field-label">Name</label>
              <input id="prof-name" className="field-input" placeholder="Loaded from profile" />
            </div>
            <div>
              <label htmlFor="prof-phone" className="field-label">Phone</label>
              <input id="prof-phone" className="field-input" placeholder="Visible only to your order's operator" readOnly />
            </div>
          </div>
          <button type="button" className="btn-primary">
            <CheckCircle2 className="h-4 w-4" aria-hidden />
            <span>Save profile</span>
          </button>
        </section>

        <section className="ticket-card space-y-3 p-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" aria-hidden />
            <h2 className="text-lg font-semibold text-ink">Notifications</h2>
          </div>
          <p className="text-sm text-ink-muted">In-app alerts (such as &ldquo;Your order is ready&rdquo;) appear here.</p>
        </section>

        <section className="ticket-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" aria-hidden />
            <span className="text-base font-medium text-ink">Privacy notice &amp; liability terms</span>
          </div>
          <Link to="/terms" className="btn-secondary">
            <span>Read notice</span>
          </Link>
        </section>
      </ScreenStateFrame>
    </div>
  );
}
