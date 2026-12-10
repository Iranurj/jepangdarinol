import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils/cn";

describe("cn", () => {
  it("menggabungkan kelas sederhana", () => {
    expect(cn("a", "b")).toBe("a b");
  });

  it("mengabaikan nilai falsy", () => {
    expect(cn("a", false, null, undefined, "c")).toBe("a c");
  });

  it("kelas Tailwind yang konflik dimenangkan yang terakhir", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });
});
