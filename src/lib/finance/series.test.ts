import { describe, expect, it } from "vitest";
import { seriesByCurrency } from "./series";

const row = (
  createdAt: string,
  currency: "USD" | "GBP",
  amountMinor: number,
  status = "succeeded",
  refundedMinor = 0,
) => ({
  createdAt,
  currency,
  amountMinor,
  status,
  refundedMinor,
});

describe("seriesByCurrency", () => {
  it("buckets net of refunds per day and keeps currencies apart", () => {
    const s = seriesByCurrency(
      [
        row("2026-12-01T10:00:00.000Z", "USD", 5000),
        row("2026-12-01T12:00:00.000Z", "USD", 2500, "partially_refunded", 1000),
        row("2026-12-03T09:00:00.000Z", "GBP", 2000),
        row("2026-12-02T09:00:00.000Z", "USD", 9999, "failed"),
      ],
      { from: "2026-12-01", to: "2026-12-03" },
    );
    expect(s.USD.unit).toBe("day");
    expect(s.USD.buckets.map((b) => b.valueMinor)).toEqual([6500, 0, 0]);
    expect(s.GBP.buckets.map((b) => b.valueMinor)).toEqual([0, 0, 2000]);
  });

  it("switches to months for long ranges and starts at the earliest payment when open-ended", () => {
    const s = seriesByCurrency(
      [row("2026-01-15T00:00:00.000Z", "USD", 100), row("2026-03-02T00:00:00.000Z", "USD", 200)],
      {},
      new Date("2026-04-10T00:00:00.000Z"),
    );
    expect(s.USD.unit).toBe("month");
    expect(s.USD.buckets.map((b) => [b.key, b.valueMinor])).toEqual([
      ["2026-01", 100],
      ["2026-02", 0],
      ["2026-03", 200],
      ["2026-04", 0],
    ]);
  });
});
