import {
  ArrowLeft,
  Banknote,
  CalendarDays,
  Camera,
  CheckCircle2,
  KeyRound,
  MapPin,
  Minus,
  Plus,
  QrCode,
  Store,
  Tag,
  WifiOff,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LaundryTicket } from "../../components/LaundryTicket";
import { ScreenStateFrame } from "../../components/StateViews";
import { StatusBadge } from "../../components/StatusBadge";
import { formatKobo } from "../../lib/money";
import type { ViewState } from "../../lib/types";

const INTAKE_ITEM_TYPES = [
  { id: "shirt", label: "Shirt" },
  { id: "trouser", label: "Trouser" },
  { id: "native", label: "Native wear" },
  { id: "bedsheet", label: "Bedsheet" },
  { id: "towel", label: "Towel" },
  { id: "jacket", label: "Jacket" },
  { id: "other", label: "Other item" },
];

export function OperatorTodayScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-ink">Today</h1>
          <p className="text-base text-ink-muted">Sorted by urgency: overdue, awaiting confirmation, due, ready.</p>
        </div>
        <Link to="/operator/intake" className="btn-primary">
          <Tag className="h-4 w-4" aria-hidden />
          <span>New intake</span>
        </Link>
      </div>

      <ScreenStateFrame
        state={viewState}
        emptyTitle="No orders waiting right now"
        emptyDescription="Booked orders, overdue bags, and items awaiting confirmation will appear here sorted by urgency."
        emptyAction={
          <Link to="/operator/intake" className="btn-primary">
            <Tag className="h-4 w-4" aria-hidden />
            <span>Start intake</span>
          </Link>
        }
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Overdue", value: "0" },
            { label: "Awaiting confirm", value: "0" },
            { label: "Due today", value: "0" },
            { label: "Ready", value: "0" },
          ].map((stat) => (
            <div key={stat.label} className="ticket-card p-3">
              <p className="text-sm text-ink-muted">{stat.label}</p>
              <p className="mono-code mt-1 text-2xl font-semibold text-ink">{stat.value}</p>
            </div>
          ))}
        </div>

        <LaundryTicket
          tagCode="BAG-000"
          ticketNumber="PP-000000"
          status="booked"
          dueLabel="Sorted by due time"
          summaryLine="Order queue layout — awaits Phase 2–3 API"
          meta={[
            { label: "Action needed", value: "Log items & tag" },
            { label: "Payment", value: "Unpaid" },
          ]}
          footer={
            <Link to="/operator/orders/preview" className="btn-secondary">
              <span>Open ticket</span>
            </Link>
          }
        />
      </ScreenStateFrame>
    </div>
  );
}

export function OperatorIntakeScreen({ viewState }: { viewState: ViewState }) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [bagTag, setBagTag] = useState("");
  const totalItems = Object.values(counts).reduce((sum, n) => sum + n, 0);

  const adjust = (id: string, delta: number) => {
    setCounts((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-ink">New intake</h1>
          <p className="text-base text-ink-muted">Large tap targets designed to log 20 items in under 60 seconds.</p>
        </div>
        <span className="mono-code rounded border border-border-strong bg-surface px-3 py-1 text-base font-semibold text-ink">
          {totalItems} items
        </span>
      </div>

      <ScreenStateFrame
        state={viewState}
        emptyTitle="No price list set up"
        emptyDescription="Add your standard and express item prices under Shop profile before starting intake."
        offlineNote="Not yet synced. Draft stays saved on this device until back online, then sends with an idempotency key."
      >
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          {viewState === "offline" && (
            <div className="inline-flex items-center gap-2 rounded border border-warning bg-warning-soft px-3 py-1.5 text-sm font-semibold text-warning">
              <WifiOff className="h-4 w-4" aria-hidden />
              <span>Not yet synced</span>
            </div>
          )}

          <section className="ticket-card space-y-3 p-4">
            <label htmlFor="bag-tag-input" className="field-label">QR bag tag number</label>
            <div className="flex gap-2">
              <input
                id="bag-tag-input"
                className="field-input mono-code flex-1"
                value={bagTag}
                onChange={(e) => setBagTag(e.target.value)}
                placeholder="BAG-001"
              />
              <button type="button" className="btn-secondary shrink-0 px-3" aria-label="Scan QR bag tag">
                <QrCode className="h-5 w-5" aria-hidden />
                <span className="hidden sm:inline">Scan tag</span>
              </button>
            </div>
          </section>

          <section className="ticket-card divide-y divide-border-ticket overflow-hidden">
            {INTAKE_ITEM_TYPES.map((item) => {
              const count = counts[item.id] ?? 0;
              return (
                <div key={item.id} className="flex items-center justify-between gap-3 p-3">
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-ink">{item.label}</p>
                    <p className="text-sm text-ink-muted">Tap + to add · damage &amp; colour notes in Phase 3</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjust(item.id, -1)}
                      className="flex h-11 w-11 items-center justify-center rounded border border-border-strong bg-canvas text-ink hover:bg-surface"
                      aria-label={`Remove one ${item.label}`}
                    >
                      <Minus className="h-5 w-5" aria-hidden />
                    </button>
                    <span className="mono-code w-8 text-center text-lg font-semibold text-ink" aria-live="polite">
                      {count}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjust(item.id, 1)}
                      className="flex h-11 w-11 items-center justify-center rounded border border-primary bg-primary-soft text-primary hover:bg-primary hover:text-white"
                      aria-label={`Add one ${item.label}`}
                    >
                      <Plus className="h-5 w-5" aria-hidden />
                    </button>
                  </div>
                </div>
              );
            })}
          </section>

          <section className="ticket-card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="text-base font-semibold text-ink">Valuable item tags &amp; photos</p>
              <p className="text-sm text-ink-muted">Compressed on device before upload (activates in Phase 3).</p>
            </div>
            <button type="button" className="btn-secondary">
              <Camera className="h-4 w-4" aria-hidden />
              <span>Add photo</span>
            </button>
          </section>

          <button type="submit" className="btn-primary w-full sm:w-auto">
            <CheckCircle2 className="h-4 w-4" aria-hidden />
            <span>Save intake ({totalItems} items)</span>
          </button>
        </form>
      </ScreenStateFrame>
    </div>
  );
}

export function OperatorOrderDetailScreen({ viewState }: { viewState: ViewState }) {
  const { orderId } = useParams();

  return (
    <div className="space-y-5">
      <Link
        to="/operator"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        <span>Back to today</span>
      </Link>

      <ScreenStateFrame
        state={viewState}
        emptyTitle="Order not found"
        emptyDescription="You can only view orders assigned to your shop."
      >
        <LaundryTicket
          tagCode="BAG-000"
          ticketNumber={orderId ?? "PP-000000"}
          status="received"
          dueLabel="Due date loads from order"
          summaryLine="Operator ticket actions"
          meta={[
            { label: "Student phone", value: "Shown only for this order" },
            { label: "Payment", value: "Unpaid" },
          ]}
        />

        <section className="ticket-card space-y-3 p-4">
          <h2 className="text-lg font-semibold text-ink">Confirm count with student PIN</h2>
          <p className="text-sm text-ink-muted">
            Washing cannot start before count confirmation. The student can confirm on their phone or enter their 4-digit PIN here.
          </p>
          <div className="flex flex-wrap gap-2">
            <input className="field-input mono-code max-w-[160px]" type="password" inputMode="numeric" maxLength={4} placeholder="••••" aria-label="Student 4-digit PIN" />
            <button type="button" className="btn-primary">
              <KeyRound className="h-4 w-4" aria-hidden />
              <span>Confirm count</span>
            </button>
          </div>
        </section>

        <section className="ticket-card space-y-3 p-4">
          <h2 className="text-lg font-semibold text-ink">Collection &amp; release code</h2>
          <p className="text-sm text-ink-muted">
            When the order is ready, ask the student for their one-time release code and confirm the item count together.
          </p>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status="ready" />
          </div>
        </section>
      </ScreenStateFrame>
    </div>
  );
}

export function OperatorScheduleScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">Schedule</h1>
      <ScreenStateFrame
        state={viewState}
        emptyTitle="No time slots created"
        emptyDescription="Add daily drop-off and pickup slots with capacity limits so students cannot overbook."
      >
        <section className="ticket-card space-y-3 p-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-primary" aria-hidden />
            <h2 className="text-lg font-semibold text-ink">Daily capacity &amp; closed days</h2>
          </div>
          <p className="text-sm text-ink-muted">
            Slot capacity locking uses PostgreSQL row locks (<code className="font-mono text-xs">SELECT ... FOR UPDATE</code>) to prevent double-booking under concurrent requests (Phase 4).
          </p>
        </section>
      </ScreenStateFrame>
    </div>
  );
}

export function OperatorEarningsScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">Earnings &amp; balances</h1>
      <ScreenStateFrame
        state={viewState}
        emptyTitle="No payments recorded yet"
        emptyDescription="Confirmed cash and bank transfer records and unpaid balances appear here."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: "Gross confirmed", value: formatKobo(0) },
            { label: "Platform fees", value: formatKobo(0) },
            { label: "Unpaid balance", value: formatKobo(0) },
          ].map((card) => (
            <div key={card.label} className="ticket-card p-4">
              <div className="flex items-center gap-2 text-sm text-ink-muted">
                <Banknote className="h-4 w-4" aria-hidden />
                <span>{card.label}</span>
              </div>
              <p className="mono-code mt-1 text-2xl font-semibold text-ink">{card.value}</p>
            </div>
          ))}
        </div>
      </ScreenStateFrame>
    </div>
  );
}

export function OperatorProfileScreen({ viewState }: { viewState: ViewState }) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">Business profile &amp; prices</h1>
      <ScreenStateFrame
        state={viewState}
        emptyTitle="Profile incomplete"
        emptyDescription="Complete your business name, landmark, opening hours, and price list to appear for students."
      >
        <section className="ticket-card space-y-4 p-4">
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-primary" aria-hidden />
            <h2 className="text-lg font-semibold text-ink">Shop details</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="op-biz" className="field-label">Business name</label>
              <input id="op-biz" className="field-input" placeholder="Shop name" />
            </div>
            <div>
              <label htmlFor="op-contact" className="field-label">Contact person</label>
              <input id="op-contact" className="field-input" placeholder="Owner / manager" />
            </div>
          </div>
          <div>
            <label htmlFor="op-landmark" className="field-label">Plain landmark description</label>
            <input id="op-landmark" className="field-input" placeholder="e.g., Beside the main gate kiosk" />
          </div>
          <div className="flex items-center gap-2 rounded border border-dashed border-border-strong bg-canvas p-3 text-sm text-ink-muted">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden />
            <span>Map pin picker (Leaflet + OpenStreetMap) connects in Phase 5.</span>
          </div>
          <button type="button" className="btn-primary">
            <CheckCircle2 className="h-4 w-4" aria-hidden />
            <span>Save profile</span>
          </button>
        </section>
      </ScreenStateFrame>
    </div>
  );
}
