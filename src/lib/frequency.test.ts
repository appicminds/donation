import { describe, expect, it } from "vitest";
import { frequencyNoun, isRecurring, parseFrequency, STRIPE_INTERVAL } from "./frequency";

describe("contribution frequency", () => {
  it("accepts only known values, and recurring ones only while switched on", () => {
    expect(parseFrequency("one_time", false)).toBe("one_time");
    expect(parseFrequency("monthly", true)).toBe("monthly");
    expect(parseFrequency("monthly", false)).toBeNull();
    expect(parseFrequency("weekly", true)).toBeNull();
    expect(parseFrequency(undefined, true)).toBeNull();
  });

  it("charges quarterly every three months", () => {
    expect(STRIPE_INTERVAL.quarterly).toEqual({ interval: "month", interval_count: 3 });
  });

  it("names each frequency", () => {
    expect(frequencyNoun("one_time")).toBe("One-time contribution");
    expect(frequencyNoun("yearly")).toBe("Yearly contribution");
    expect(isRecurring("one_time")).toBe(false);
    expect(isRecurring(null)).toBe(false);
    expect(isRecurring("quarterly")).toBe(true);
  });
});
