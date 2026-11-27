import { describe, it, expect } from "vitest";
import { calculateAge, isAtLeast18 } from "../age";

describe("Age verification and edge cases", () => {
  const refDate = new Date("2026-11-27T00:00:00Z");

  it("returns exactly 18 when birthday is today", () => {
    const dob = new Date("2008-11-27T00:00:00Z");
    expect(calculateAge(dob, refDate)).toBe(18);
    expect(isAtLeast18(dob, refDate)).toBe(true);
  });

  it("returns 17 when birthday is tomorrow", () => {
    const dob = new Date("2008-11-28T00:00:00Z");
    expect(calculateAge(dob, refDate)).toBe(17);
    expect(isAtLeast18(dob, refDate)).toBe(false);
  });

  it("returns 18 when birthday was yesterday", () => {
    const dob = new Date("2008-11-26T00:00:00Z");
    expect(calculateAge(dob, refDate)).toBe(18);
    expect(isAtLeast18(dob, refDate)).toBe(true);
  });

  it("correctly identifies under-18 learners", () => {
    expect(isAtLeast18("2010-05-15", refDate)).toBe(false);
    expect(isAtLeast18("2009-12-31", refDate)).toBe(false);
  });

  it("correctly identifies adult learners", () => {
    expect(isAtLeast18("2000-01-01", refDate)).toBe(true);
    expect(isAtLeast18("2005-08-20", refDate)).toBe(true);
  });

  it("handles leap year edge case (Feb 29)", () => {
    const leapDob = new Date("2008-02-29T00:00:00Z");
    const feb28 = new Date("2026-02-28T00:00:00Z");
    const mar01 = new Date("2026-03-01T00:00:00Z");

    // On Feb 28, 2026 (non-leap year), has not had 18th birthday yet
    expect(calculateAge(leapDob, feb28)).toBe(17);
    expect(isAtLeast18(leapDob, feb28)).toBe(false);

    // On Mar 1, 2026, has reached 18
    expect(calculateAge(leapDob, mar01)).toBe(18);
    expect(isAtLeast18(leapDob, mar01)).toBe(true);
  });
});
