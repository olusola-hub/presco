/** Format integer kobo strictly as Nigerian naira (₦). */
export function formatKobo(kobo: number): string {
  const safe = Number.isFinite(kobo) ? Math.round(kobo) : 0;
  const naira = safe / 100;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: safe % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(naira);
}
