import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeDueDate,
  validateEmail,
  validateListName,
  validatePassword,
  validateTaskText,
} from "../lib/validation";
import {
  formatDueDateLabel,
  getLocalTodayIso,
  isTaskOverdue,
} from "../lib/dates";

describe("validation helpers", () => {
  it("validates email addresses", () => {
    assert.equal(validateEmail(""), "Email address is required.");
    assert.equal(validateEmail("not-an-email"), "Please enter a valid email address.");
    assert.equal(validateEmail("judge@example.com"), null);
  });

  it("validates passwords for login and signup", () => {
    assert.equal(validatePassword(""), "Password is required.");
    assert.equal(validatePassword("short", false), null);
    assert.equal(
      validatePassword("short", true),
      "Password must be at least 8 characters long."
    );
    assert.equal(validatePassword("longenough", true), null);
  });

  it("trims and validates list names", () => {
    assert.deepEqual(validateListName("   "), {
      value: "",
      error: "List name cannot be empty.",
    });
    assert.deepEqual(validateListName("  Groceries  "), {
      value: "Groceries",
      error: null,
    });
  });

  it("trims and validates task text", () => {
    assert.deepEqual(validateTaskText(""), {
      value: "",
      error: "Task description cannot be empty.",
    });
    assert.deepEqual(validateTaskText("  Ship TaskFlow  "), {
      value: "Ship TaskFlow",
      error: null,
    });
  });

  it("normalizes ISO due dates", () => {
    assert.equal(normalizeDueDate(""), null);
    assert.equal(normalizeDueDate("invalid"), null);
    assert.equal(normalizeDueDate("2026-12-31"), "2026-12-31");
  });
});

describe("date helpers", () => {
  it("detects overdue open tasks accurately", () => {
    assert.equal(isTaskOverdue("2026-12-26", false, "2026-12-27"), true);
    assert.equal(isTaskOverdue("2026-12-27", false, "2026-12-27"), false);
    assert.equal(isTaskOverdue("2026-12-26", true, "2026-12-27"), false);
    assert.equal(isTaskOverdue(null, false, "2026-12-27"), false);
  });

  it("formats relative due dates cleanly", () => {
    const ref = new Date(2026, 11, 27); // Dec 27, 2026
    assert.equal(getLocalTodayIso(ref), "2026-12-27");
    assert.equal(formatDueDateLabel("2026-12-27", ref), "Today");
    assert.equal(formatDueDateLabel("2026-12-28", ref), "Tomorrow");
    assert.equal(formatDueDateLabel("2026-12-26", ref), "Yesterday");
  });
});
