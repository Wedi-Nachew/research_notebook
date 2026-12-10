import { describe, expect, it, vi } from "vitest";
import { parsePageParam } from "../lib/pagination";
import { collectAllPages } from "../lib/payload-pagination";

describe("parsePageParam", () => {
  it("defaults missing and invalid pages to page 1", () => {
    expect(parsePageParam(undefined)).toBe(1);
    expect(parsePageParam("")).toBe(1);
    expect(parsePageParam("abc")).toBe(1);
    expect(parsePageParam("0")).toBe(1);
    expect(parsePageParam("-2")).toBe(1);
    expect(parsePageParam("1.5")).toBe(1);
  });

  it("accepts positive integers and the first value of an array", () => {
    expect(parsePageParam("3")).toBe(3);
    expect(parsePageParam(["4", "9"])).toBe(4);
  });
});

describe("collectAllPages", () => {
  it("walks pages until hasNextPage is false", async () => {
    const findPage = vi.fn(async (page: number) => {
      if (page === 1) {
        return { docs: ["a", "b"], hasNextPage: true };
      }
      return { docs: ["c"], hasNextPage: false };
    });

    await expect(collectAllPages(findPage)).resolves.toEqual(["a", "b", "c"]);
    expect(findPage).toHaveBeenCalledTimes(2);
    expect(findPage).toHaveBeenNthCalledWith(1, 1);
    expect(findPage).toHaveBeenNthCalledWith(2, 2);
  });

  it("stops defensively when a page claims more data but returns no docs", async () => {
    const findPage = vi.fn(async () => ({ docs: [], hasNextPage: true }));

    await expect(collectAllPages(findPage)).resolves.toEqual([]);
    expect(findPage).toHaveBeenCalledTimes(1);
  });
});
