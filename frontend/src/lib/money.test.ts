import { describe, expect, it } from "vitest";
import { formatKobo } from "./money";
import { telLink, whatsappLink } from "./contact";

describe("formatKobo", () => {
  it("formats 15000 kobo as ₦150", () => {
    expect(formatKobo(15000)).toContain("150");
    expect(formatKobo(15000)).toContain("₦");
  });

  it("formats fractional kobo cleanly", () => {
    expect(formatKobo(15050)).toContain("150.50");
  });
});

describe("contact links", () => {
  it("builds tel and WhatsApp links for Nigerian numbers", () => {
    expect(telLink("0801 234 5678")).toBe("tel:08012345678");
    expect(whatsappLink("08012345678", "Hello")).toBe("https://wa.me/2348012345678?text=Hello");
  });
});
