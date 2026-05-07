import { describe, expect, test } from "bun:test";

import { isOriginList, parseOriginList } from "./origins";

describe("origin list parsing", () => {
  test("parses comma-separated origins for local and production clients", () => {
    expect(parseOriginList("https://jrth.dev, http://localhost:3001")).toEqual([
      "https://jrth.dev",
      "http://localhost:3001",
    ]);
  });

  test("normalizes trailing slashes and removes duplicates", () => {
    expect(parseOriginList("http://localhost:3001/, http://localhost:3001")).toEqual([
      "http://localhost:3001",
    ]);
  });

  test("rejects invalid origin lists", () => {
    expect(isOriginList("https://jrth.dev, localhost:3001")).toBe(false);
  });
});
