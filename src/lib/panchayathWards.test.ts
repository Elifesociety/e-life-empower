import { describe, expect, it } from "vitest";
import { createWardNumbers } from "./panchayathWards";

describe("createWardNumbers", () => {
  it("creates one numbered entry for each ward in a panchayath", () => {
    expect(createWardNumbers("4")).toEqual(["1", "2", "3", "4"]);
  });

  it("returns no wards when the panchayath has no valid ward count", () => {
    expect(createWardNumbers(null)).toEqual([]);
    expect(createWardNumbers("0")).toEqual([]);
  });
});