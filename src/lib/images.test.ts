import { describe, expect, test } from "vitest";
import { canOptimizeImage } from "./images";

describe("canOptimizeImage", () => {
  test("optimizes bundled files and our Blob store", () => {
    expect(canOptimizeImage("/branding/connect-upp-logo.png")).toBe(true);
    expect(canOptimizeImage("https://abc123.public.blob.vercel-storage.com/uploads/x.png")).toBe(true);
  });

  test("serves anything else untouched", () => {
    expect(canOptimizeImage("https://example.com/logo.png")).toBe(false);
    expect(canOptimizeImage("//example.com/logo.png")).toBe(false);
    expect(canOptimizeImage("http://abc.public.blob.vercel-storage.com/x.png")).toBe(false);
    expect(canOptimizeImage("not a url")).toBe(false);
  });
});
