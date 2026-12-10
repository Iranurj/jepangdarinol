import { describe, expect, it } from "vitest";
import { formatRupiah, pricing } from "@/config/site";

describe("formatRupiah", () => {
  it("nol menjadi Rp0", () => {
    expect(formatRupiah(0)).toBe("Rp0");
  });

  it("memakai pemisah ribuan id-ID", () => {
    expect(formatRupiah(149000)).toBe("Rp149.000");
    expect(formatRupiah(249000)).toBe("Rp249.000");
    expect(formatRupiah(1000000)).toBe("Rp1.000.000");
  });

  it("harga final program tidak berubah diam-diam", () => {
    const byId = Object.fromEntries(pricing.map((p) => [p.id, p.harga]));
    expect(byId.gratis).toBe(0);
    expect(byId.n5).toBe(149000);
    expect(byId.n4).toBe(179000);
    expect(byId.bundel).toBe(249000);
  });
});
