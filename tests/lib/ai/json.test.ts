import { describe, it, expect } from "vitest";
import { extractJson } from "@/lib/ai/json";

describe("extractJson", () => {
  it("parses direct JSON object", () => {
    expect(extractJson('{"a":1}')).toEqual({ a: 1 });
  });

  it("parses direct JSON array", () => {
    expect(extractJson("[1,2,3]")).toEqual([1, 2, 3]);
  });

  it("parses code-fenced JSON (```json)", () => {
    const raw = 'Here is the result:\n```json\n{"x": 42}\n```\nDone.';
    expect(extractJson(raw)).toEqual({ x: 42 });
  });

  it("parses code-fenced JSON without language tag", () => {
    const raw = '```\n{"y": true}\n```';
    expect(extractJson(raw)).toEqual({ y: true });
  });

  it("extracts JSON wrapped in prose", () => {
    const raw = 'Sure! Here you go: {"name":"Ada","age":30} hope that helps.';
    expect(extractJson(raw)).toEqual({ name: "Ada", age: 30 });
  });

  it("uses balanced-brace extraction with nested objects", () => {
    const raw = 'prefix {"outer":{"inner":{"v":1}},"arr":[1,2,3]} suffix garbage }}}';
    expect(extractJson(raw)).toEqual({
      outer: { inner: { v: 1 } },
      arr: [1, 2, 3],
    });
  });

  it("ignores braces inside strings", () => {
    const raw = 'note: {"msg":"hello } world {","ok":true}';
    expect(extractJson(raw)).toEqual({ msg: "hello } world {", ok: true });
  });

  it("throws on empty input", () => {
    expect(() => extractJson("")).toThrow(/Empty/);
  });

  it("throws when no JSON found", () => {
    expect(() => extractJson("just plain prose with no json")).toThrow(/No JSON/);
  });

  it("throws on unbalanced/malformed JSON", () => {
    expect(() => extractJson('{"a": 1, "b": ')).toThrow();
  });

  it("handles preceding standalone brackets/braces in conversational prose (BUG-MEDIUM-3)", () => {
    const raw = 'Here is the list [of tasks]: {"overview": "plan", "items": [1, 2]}';
    expect(extractJson(raw)).toEqual({ overview: "plan", items: [1, 2] });
  });
});
