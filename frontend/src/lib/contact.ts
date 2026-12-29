export function telLink(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return `tel:${digits}`;
}

export function whatsappLink(phone: string, message?: string): string {
  const cleaned = phone.replace(/[^\d]/g, "");
  const intl = cleaned.startsWith("0") ? `234${cleaned.slice(1)}` : cleaned;
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${intl}${query}`;
}
