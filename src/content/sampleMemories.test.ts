import { describe, expect, it } from "vitest";
import { sampleMemories, showSampleMemories } from "./sampleMemories";

describe("showSampleMemories", () => {
  it("is off by default, including production and CI", () => {
    expect(showSampleMemories({})).toBe(false);
    expect(showSampleMemories({ VERCEL_ENV: "production" })).toBe(false);
    expect(showSampleMemories({ CI: "true", NODE_ENV: "production" })).toBe(false);
  });
  it("is on for Vercel preview deployments", () => {
    expect(showSampleMemories({ VERCEL_ENV: "preview" })).toBe(true);
  });
  it("follows SHOW_SAMPLE_MEMORIES when it is set", () => {
    expect(showSampleMemories({ SHOW_SAMPLE_MEMORIES: "1", VERCEL_ENV: "production" })).toBe(true);
    expect(showSampleMemories({ SHOW_SAMPLE_MEMORIES: "0", VERCEL_ENV: "preview" })).toBe(false);
  });
  it("has unique ids that cannot clash with database ids", () => {
    const ids = sampleMemories.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.startsWith("sample-"))).toBe(true);
  });
});
