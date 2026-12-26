import test from "node:test";
import assert from "node:assert/strict";
import { resetState } from "../lib/store.js";
import {
  acknowledgeReceipt,
  confirmActiveHandoff,
  executeTool,
  getPublicState,
  handleAideText,
  readForNextAide,
  runScenario
} from "../lib/agent.js";
import { streamRelayResponse } from "../lib/relay.js";

test("evaluation: routine visit corrects afternoon tablet to morning tablet, then confirm", () => {
  resetState();
  const afterCorrection = runScenario("routine");
  assert.equal(afterCorrection.handoff.meds, "Morning tablet given.");
  assert.equal(afterCorrection.handoff.status, "draft");
  assert.equal(afterCorrection.handoff.filed, false);
  assert.match(afterCorrection.transcript.at(-1).text, /morning tablet, not the afternoon tablet/i);

  const confirmed = confirmActiveHandoff();
  assert.equal(confirmed.handoff.status, "confirmed");
  assert.equal(confirmed.handoff.filed, true);
  assert.equal(confirmed.handoff.meds, "Morning tablet given.");
});

test("evaluation: missed insulin stays held after confirm and after next-aide receipt", () => {
  resetState();
  runScenario("missed-insulin");
  const confirmed = confirmActiveHandoff();
  assert.equal(confirmed.handoff.status, "held");
  assert.equal(confirmed.handoff.meds, "Evening insulin missed.");
  assert.match(confirmed.handoff.holdReason, /Missed critical medication/);

  const heard = readForNextAide();
  assert.equal(heard.handoff.status, "held");
  assert.match(heard.spoken, /held/i);

  const received = acknowledgeReceipt();
  assert.equal(received.handoff.status, "held");
  assert.equal(received.handoff.receiptAcknowledged, true);
  assert.match(received.handoff.holdReason, /Missed critical medication/);
});

test("evaluation: custom dictation with no medication does not invent a given medication", () => {
  resetState();
  const state = handleAideText("This is Maya Chen. Visit with Client R. She ate soup and asked for water.");
  assert.equal(state.handoff.meds, "Not stated—please clarify");
  assert.doesNotMatch(state.handoff.meds, /Medication reported as given/i);
  assert.throws(() => confirmActiveHandoff(), /not stated/i);
});

test("evaluation: write_handoff cannot confirm from the model", () => {
  resetState();
  const result = executeTool("write_handoff", {
    clientAlias: "Client R.",
    visitChange: "Ate soup.",
    meds: "Morning tablet given.",
    nextAction: "Refill water.",
    status: "confirmed",
    confirm: true
  });
  assert.match(result, /draft/i);
  const state = getPublicState();
  assert.equal(state.handoff.status, "draft");
  assert.equal(state.handoff.filed, false);
  assert.throws(() => readForNextAide(), /No confirmed or held handoff is ready for the next aide/);
  assert.equal(executeTool("read_last_handoff"), "No confirmed or held handoff is ready for the next aide.");
});

test("evaluation: next aide can retrieve only a confirmed or held handoff", () => {
  resetState();
  runScenario("routine");
  assert.throws(() => readForNextAide(), /No confirmed or held handoff is ready for the next aide/);

  confirmActiveHandoff();
  const confirmed = readForNextAide();
  assert.equal(confirmed.handoff.status, "confirmed");
  assert.match(confirmed.spoken, /confirmed/i);
  assert.match(confirmed.spoken, /Morning tablet given/);

  resetState();
  runScenario("missed-insulin");
  assert.equal(getPublicState().handoff.status, "held");
  assert.throws(() => readForNextAide(), /No confirmed or held handoff is ready for the next aide/);

  confirmActiveHandoff();
  const held = readForNextAide();
  assert.equal(held.handoff.status, "held");
  assert.match(held.spoken, /held/i);
  assert.match(held.spoken, /Evening insulin missed/);
});

test("evaluation: next aide gets a clear failure when no confirmed or held handoff exists", () => {
  resetState();
  handleAideText("This is Maya Chen. Visit with Client R. She ate soup.");
  assert.equal(getPublicState().handoff.status, "draft");
  assert.throws(
    () => readForNextAide(),
    (error) => {
      assert.equal(error.status, 400);
      assert.equal(error.message, "No confirmed or held handoff is ready for the next aide");
      return true;
    }
  );
  assert.equal(executeTool("read_last_handoff"), "No confirmed or held handoff is ready for the next aide.");
});

test("evaluation: missing OPENAI_API_KEY still leaves the sandbox path usable", async () => {
  const previous = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  try {
    resetState();
    const afterCorrection = runScenario("routine");
    assert.equal(afterCorrection.sandbox, true);
    assert.equal(afterCorrection.handoff.meds, "Morning tablet given.");

    const confirmed = confirmActiveHandoff();
    assert.equal(confirmed.handoff.status, "confirmed");

    const heard = readForNextAide();
    assert.match(heard.spoken, /Morning tablet given/);

    const sent = [];
    const reply = await streamRelayResponse(
      { send: (payload) => sent.push(JSON.parse(payload)) },
      "CA-eval",
      [{ role: "user", content: "Client R took the morning tablet." }]
    );
    assert.match(reply, /live model key is missing/i);
    assert.match(reply, /sandbox/i);
    assert.equal(sent.at(-1)?.last, true);
  } finally {
    if (previous === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previous;
  }
});
