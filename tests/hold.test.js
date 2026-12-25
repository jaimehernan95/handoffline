import test from "node:test";
import assert from "node:assert/strict";
import { applyHoldRule, evaluateHold } from "../lib/hold.js";

test("missed insulin holds the handoff", () => {
  const result = evaluateHold("The evening insulin was missed.");
  assert.equal(result.held, true);
  assert.equal(result.holdReason, "Missed critical medication");
});

test("routine visit does not hold", () => {
  const result = evaluateHold("She ate soup and took the morning tablet.");
  assert.equal(result.held, false);
});

test("confirm cannot clear a hold", () => {
  const next = applyHoldRule({
    status: "confirmed",
    visitChange: "Client fell in the hallway.",
    meds: "",
    risks: "",
    nextAction: ""
  }, "confirm");
  assert.equal(next.status, "held");
  assert.equal(next.holdReason, "Fall reported");
});
