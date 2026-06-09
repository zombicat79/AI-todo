import { describe, it, expect } from "@jest/globals";

describe("Mock test", () => {
  it("runs a simple mock test", () => {
    const test = true;
    expect(test).toBe(true);
  });
});
