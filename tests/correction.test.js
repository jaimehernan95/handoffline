import test from "node:test";
import assert from "node:assert/strict";
import { resetState } from "../lib/store.js";
import { confirmActiveHandoff, runScenario } from "../lib/agent.js";

test("routine correction updates meds and read-back before confirm", () => {
  resetState();
  const afterCorrection = runScenario("routine");
  assert.equal(afterCorrection.handoff.meds, "Morning tablet given.");
  assert.match(afterCorrection.transcript.at(-1).text, /morning tablet, not the afternoon tablet/i);
  assert.doesNotMatch(afterCorrection.handoff.visitChange, /afternoon tablet/i);

  const confirmed = confirmActiveHandoff();
  assert.equal(confirmed.handoff.status, "confirmed");
  assert.equal(confirmed.handoff.meds, "Morning tablet given.");
  assert.match(confirmed.transcript.at(-1).text, /Morning tablet given/);
});

test("missed insulin stays held after corrected confirm", () => {
  resetState();
  runScenario("missed-insulin");
  const confirmed = confirmActiveHandoff();
  assert.equal(confirmed.handoff.status, "held");
  assert.equal(confirmed.handoff.meds, "Evening insulin missed.");
});
