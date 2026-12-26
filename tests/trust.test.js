import test from "node:test";
import assert from "node:assert/strict";
import { resetState } from "../lib/store.js";
import {
  acknowledgeReceipt,
  confirmActiveHandoff,
  executeTool,
  handleAideText,
  readForNextAide,
  runScenario
} from "../lib/agent.js";

test("custom dictation does not invent a given medication", () => {
  resetState();
  const state = handleAideText("This is Maya Chen. Visit with Client R. She ate soup and asked for water.");
  assert.equal(state.handoff.meds, "Not stated—please clarify");
  assert.throws(() => confirmActiveHandoff(), /not stated/i);
});

test("write_handoff cannot confirm from the model", () => {
  resetState();
  const result = executeTool("write_handoff", {
    clientAlias: "Client R.",
    visitChange: "Ate soup.",
    meds: "Morning tablet given.",
    nextAction: "Refill water.",
    confirm: true
  });
  assert.match(result, /draft/i);
  assert.throws(() => readForNextAide(), /confirmed or held/i);
  assert.match(executeTool("read_last_handoff"), /No confirmed or held handoff/i);
});

test("receipt acknowledgment does not clear a hold", () => {
  resetState();
  runScenario("missed-insulin");
  confirmActiveHandoff();
  readForNextAide();
  const after = acknowledgeReceipt();
  assert.equal(after.handoff.status, "held");
  assert.equal(after.handoff.receiptAcknowledged, true);
});
