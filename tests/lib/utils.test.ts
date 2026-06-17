import { describe, it, expect } from "vitest";
import { parseTags, stringifyTags, isOverdue, relativeDay, clamp, safeJson } from "@/lib/utils";

describe("parseTags", () => {
  it('parses ["a","b"]', () => {
    expect(parseTags('["a","b"]')).toEqual(["a", "b"]);
  });

  it("returns [] for empty string", () => {
    expect(parseTags("")).toEqual([]);
  });

  it("returns [] for null/undefined", () => {
    expect(parseTags(null)).toEqual([]);
    expect(parseTags(undefined)).toEqual([]);
  });

  it("returns [] for malformed JSON", () => {
    expect(parseTags("not json")).toEqual([]);
  });

  it("filters non-string values", () => {
    expect(parseTags('["a",1,null,"b"]')).toEqual(["a", "b"]);
  });

  it("returns [] for non-array JSON", () => {
    expect(parseTags('{"a":1}')).toEqual([]);
  });
});

describe("stringifyTags", () => {
  it("stringifies array", () => {
    expect(stringifyTags(["a", "b"])).toBe('["a","b"]');
  });

  it("handles undefined", () => {
    expect(stringifyTags(undefined)).toBe("[]");
  });
});

describe("isOverdue", () => {
  it("returns false for null/undefined", () => {
    expect(isOverdue(null)).toBe(false);
    expect(isOverdue(undefined)).toBe(false);
  });

  it("returns true for past date (yesterday or older)", () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(isOverdue(yesterday)).toBe(true);
  });

  it("returns false for today's date even if in the past", () => {
    expect(isOverdue(new Date(Date.now() - 60_000))).toBe(false);
  });

  it("returns false for future date", () => {
    expect(isOverdue(new Date(Date.now() + 60_000))).toBe(false);
  });
});

describe("relativeDay", () => {
  it("returns empty string for nullish", () => {
    expect(relativeDay(null)).toBe("");
    expect(relativeDay(undefined)).toBe("");
  });

  it("returns Today for current date", () => {
    expect(relativeDay(new Date())).toBe("Today");
  });

  it("returns Tomorrow for +1 day", () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    expect(relativeDay(d)).toBe("Tomorrow");
  });

  it("returns Yesterday for -1 day", () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    expect(relativeDay(d)).toBe("Yesterday");
  });

  it("returns 'In N days' for near-future", () => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    expect(relativeDay(d)).toBe("In 3 days");
  });
});

describe("clamp", () => {
  it("clamps within range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
  });
});

describe("safeJson", () => {
  it("parses valid JSON", () => {
    expect(safeJson('{"a":1}', {})).toEqual({ a: 1 });
  });

  it("returns fallback for invalid JSON", () => {
    expect(safeJson("garbage", { fallback: true })).toEqual({ fallback: true });
  });

  it("returns fallback for null/empty", () => {
    expect(safeJson(null, [])).toEqual([]);
    expect(safeJson("", "x")).toBe("x");
  });
});
