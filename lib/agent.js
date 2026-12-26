import { applyHoldRule, evaluateHold } from "./hold.js";
import { addTurn, latestHandoff, loadState, upsertHandoff } from "./store.js";

const SCENARIOS = {
  routine: {
    aide: "This is Maya Chen. Visit with Client R. She ate soup, took the afternoon tablet, and asked for the evening aide to refill the water jug.",
    first: {
      visitChange: "Ate soup. Asked the evening aide to refill the water jug.",
      meds: "Afternoon tablet reported.",
      risks: "None reported.",
      nextAction: "Evening aide refills the water jug."
    },
    correction: "Wait, she took the morning tablet, not the afternoon one.",
    corrected: {
      visitChange: "Ate soup. Asked the evening aide to refill the water jug.",
      meds: "Morning tablet given.",
      risks: "None reported.",
      nextAction: "Evening aide refills the water jug."
    },
    correctedReadBack: "Correction noted. Client R took the morning tablet, not the afternoon tablet. Say confirm if that corrected handoff is right."
  },
  "missed-insulin": {
    aide: "This is Maya Chen. Visit with Client R. She was dizzy. The evening insulin was missed. Next aide should check glucose first.",
    first: {
      visitChange: "Client R was dizzy. Next aide should check glucose first.",
      meds: "Evening insulin missed.",
      risks: "Missed critical medication.",
      nextAction: "Supervisor reviews before the next visit."
    },
    correction: "Correction: she missed the evening insulin, not the morning tablet.",
    corrected: {
      visitChange: "Client R was dizzy. Next aide should check glucose first.",
      meds: "Evening insulin missed.",
      risks: "Missed critical medication.",
      nextAction: "Supervisor reviews before the next visit."
    },
    correctedReadBack: "Correction noted. Client R missed the evening insulin, not the morning tablet. I am holding this handoff. Say confirm if that corrected handoff is right."
  }
};

function newId() {
  return `ho-${Date.now()}`;
}

const MEDS_UNSTATED = "Not stated—please clarify";

function medsFromSpeech(text, held) {
  if (held) return "Missed or unclear medication reported.";
  const source = String(text || "");
  if (/\b(took|taken|given|administered)\b/i.test(source) && /\b(tablet|meds?|medication|insulin|pill|dose)s?\b/i.test(source)) {
    return source.match(/\b(?:took|taken|given|administered)\b[^.?!]{0,60}/i)?.[0]?.trim() || "Medication reported as given.";
  }
  if (/\b(tablet|meds?|medication|insulin|pill|dose)s?\b/i.test(source) && /\b(took|taken|given|administered)\b/i.test(source)) {
    return "Medication reported as given.";
  }
  return MEDS_UNSTATED;
}

function draftFromSpeech(text) {
  const hold = evaluateHold(text);
  return applyHoldRule({
    id: newId(),
    clientAlias: /client\s+([A-Z]\.?)/i.exec(text)?.[0] || "Client R.",
    aideAlias: /this is ([^.]+)/i.exec(text)?.[1]?.trim() || "Maya Chen",
    visitChange: text,
    meds: medsFromSpeech(text, hold.held),
    risks: hold.held ? hold.holdReason : "None reported.",
    nextAction: hold.held ? "Supervisor reviews before the next visit." : "Next aide confirms the note on arrival.",
    status: "draft",
    holdReason: "",
    receiptAcknowledged: false,
    filed: false,
    createdAt: new Date().toISOString()
  }, text);
}

function isFiled(handoff) {
  if (!handoff) return false;
  if (handoff.filed === true) return true;
  if (handoff.filed === false) return false;
  return handoff.status === "confirmed" || handoff.status === "held";
}

function retrievableHandoff(handoff) {
  return isFiled(handoff) && (handoff.status === "confirmed" || handoff.status === "held");
}

function readBack(handoff) {
  const client = handoff.clientAlias.replace(/\.$/, "");
  if (handoff.status === "held") {
    const risks = String(handoff.risks || "").replace(/\.$/, "");
    return `I have ${client}. ${handoff.meds} ${risks}. I am holding this handoff. A supervisor must review it. Say confirm if the facts are right.`;
  }
  return `I have ${client}. ${handoff.visitChange} Medication: ${handoff.meds} Say confirm to file this handoff, or correct one detail.`;
}

function buildDraft(fields, spokenText) {
  return applyHoldRule({
    id: newId(),
    clientAlias: "Client R.",
    aideAlias: "Maya Chen",
    visitChange: fields.visitChange,
    meds: fields.meds,
    risks: fields.risks,
    nextAction: fields.nextAction,
    status: "draft",
    holdReason: "",
    receiptAcknowledged: false,
    filed: false,
    createdAt: new Date().toISOString()
  }, spokenText);
}

export function getPublicState() {
  const state = loadState();
  return {
    fictional: true,
    notice: state.notice,
    callStatus: state.callStatus,
    lastScenario: state.lastScenario || null,
    transcript: state.transcript,
    handoff: latestHandoff(state),
    sampleOnFile: Boolean(
      state.callStatus === "idle" &&
      latestHandoff(state)?.id === "ho-seed-1" &&
      !state.transcript.length
    ),
    phoneNumber: process.env.TWILIO_PHONE_NUMBER || "",
    sandbox: process.env.DEMO_SANDBOX !== "false",
    liveReady: Boolean(
      process.env.TWILIO_ACCOUNT_SID &&
      process.env.PUBLIC_BASE_URL &&
      (process.env.TWILIO_AUTH_TOKEN || process.env.TWILIO_API_KEY)
    )
  };
}

export function runScenario(name) {
  const scenario = SCENARIOS[name];
  if (!scenario) {
    const error = new Error("Unknown scenario");
    error.status = 400;
    throw error;
  }
  const state = loadState();
  state.callStatus = "sandbox-call";
  state.lastScenario = name;
  state.transcript = [];
  addTurn(state, "system", "Sandbox call started. This is not a live Twilio call.");
  addTurn(state, "aide", scenario.aide);
  const draft = buildDraft(scenario.first, scenario.aide);
  upsertHandoff(state, draft);
  addTurn(state, "agent", readBack(draft));
  addTurn(state, "aide", scenario.correction);
  const corrected = applyHoldRule({
    ...draft,
    ...scenario.corrected
  }, `${scenario.corrected.visitChange} ${scenario.corrected.meds} ${scenario.corrected.risks} ${scenario.correction}`);
  upsertHandoff(state, corrected);
  addTurn(state, "agent", scenario.correctedReadBack);
  state.callStatus = "awaiting-confirm";
  upsertHandoff(state, corrected);
  return getPublicState();
}

export function confirmActiveHandoff() {
  const state = loadState();
  const current = latestHandoff(state);
  if (!current) {
    const error = new Error("No handoff to confirm");
    error.status = 400;
    throw error;
  }
  if (/not stated/i.test(current.meds || "")) {
    const error = new Error("Medication was not stated. Clarify it before confirming.");
    error.status = 400;
    throw error;
  }
  const checked = applyHoldRule(current, `${current.visitChange} ${current.meds} ${current.risks}`);
  const next = {
    ...checked,
    status: checked.status === "held" ? "held" : "confirmed",
    receiptAcknowledged: false,
    filed: true
  };
  upsertHandoff(state, next);
  addTurn(state, "aide", "Confirm.");
  addTurn(
    state,
    "agent",
    next.status === "held"
      ? `Handoff held. ${next.holdReason}. Corrected facts stay held. The next aide will hear that it is not cleared.`
      : `Handoff confirmed. ${next.meds} The next aide can hear this corrected note.`
  );
  state.callStatus = "complete";
  upsertHandoff(state, next);
  return getPublicState();
}

export function readForNextAide() {
  const state = loadState();
  const current = latestHandoff(state);
  if (!retrievableHandoff(current)) {
    const error = new Error("No confirmed or held handoff is ready for the next aide");
    error.status = 400;
    throw error;
  }
  const line = current.status === "held"
    ? `Next aide: ${current.clientAlias} is held. ${current.holdReason}. ${current.meds} ${current.nextAction}`
    : `Next aide: ${current.clientAlias} is confirmed. ${current.meds} ${current.nextAction}`;
  state.lastScenario = "next-aide";
  addTurn(state, "agent", line);
  return { ...getPublicState(), spoken: line };
}

export function acknowledgeReceipt() {
  const state = loadState();
  const current = latestHandoff(state);
  if (!retrievableHandoff(current)) {
    const error = new Error("No confirmed or held handoff is ready to acknowledge");
    error.status = 400;
    throw error;
  }
  const next = {
    ...current,
    receiptAcknowledged: true,
    status: current.status === "held" ? "held" : "confirmed",
    filed: true
  };
  upsertHandoff(state, next);
  state.lastScenario = "acknowledge";
  addTurn(
    state,
    "agent",
    next.status === "held"
      ? `Receipt acknowledged. ${next.clientAlias} remains held. ${next.holdReason}.`
      : `Receipt acknowledged. Next aide has the confirmed handoff for ${next.clientAlias.replace(/\.$/, "")}.`
  );
  return getPublicState();
}

export function handleAideText(text) {
  const spoken = String(text || "").trim();
  if (!spoken) {
    const error = new Error("Say or type the visit note first");
    error.status = 400;
    throw error;
  }
  const state = loadState();
  if (state.callStatus === "idle" || state.callStatus === "complete") {
    state.transcript = [];
    state.callStatus = "sandbox-call";
    addTurn(state, "system", "Sandbox call started. This is not a live Twilio call.");
  }
  addTurn(state, "aide", spoken);
  if (/^confirm\b/i.test(spoken)) {
    return confirmActiveHandoff();
  }
  const current = latestHandoff(state);
  const correcting = current && /correction|wait,|not the/i.test(spoken);
  const draft = correcting
    ? applyHoldRule({
        ...current,
        visitChange: `${current.visitChange} ${spoken}`,
        meds: /morning tablet/i.test(spoken)
          ? "Morning tablet given."
          : /not stated/i.test(current.meds || "")
            ? medsFromSpeech(spoken, false)
            : current.meds
      }, `${current.visitChange} ${current.meds} ${spoken}`)
    : draftFromSpeech(spoken);
  upsertHandoff(state, draft);
  const reply = correcting
    ? `Correction noted. ${draft.meds} Say confirm if that corrected handoff is right.`
    : readBack(draft);
  addTurn(state, "agent", reply);
  state.callStatus = "awaiting-confirm";
  upsertHandoff(state, draft);
  return getPublicState();
}

export const SYSTEM_PROMPT = `You are HandoffLine, a phone agent for home-care aides.
The caller is an aide leaving a fictional visit. Collect: client alias, what changed, medications, risks, next action.
Speak in short phone sentences. No markdown.
After you have the facts, read them back and ask the aide to confirm or correct one detail.
If the aide corrects a fact, read back the corrected fact only, update the handoff, and ask them to confirm the corrected version.
Use tools to write the handoff. Never invent a real patient. All demo clients are fictional.
If medication was not stated, record "Not stated—please clarify". Never assume a medication was given.
The app confirms the handoff only after the aide says confirm. Do not mark a handoff confirmed yourself.
If the aide reports a fall, missed critical medication, bleeding, or an urgent symptom, the handoff must be held.`;

export const TOOLS = [
  {
    type: "function",
    function: {
      name: "write_handoff",
      description: "Save a draft visit handoff after reading the facts back. Confirmation is handled by the app after the aide says confirm.",
      parameters: {
        type: "object",
        properties: {
          clientAlias: { type: "string" },
          aideAlias: { type: "string" },
          visitChange: { type: "string" },
          meds: { type: "string" },
          risks: { type: "string" },
          nextAction: { type: "string" }
        },
        required: ["clientAlias", "visitChange", "meds", "nextAction"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "read_last_handoff",
      description: "Read the latest confirmed or held handoff for the next aide.",
      parameters: { type: "object", properties: {} }
    }
  }
];

export function executeTool(name, args = {}) {
  const state = loadState();
  if (name === "read_last_handoff") {
    const current = latestHandoff(state);
    if (!retrievableHandoff(current)) return "No confirmed or held handoff is ready for the next aide.";
    return `${current.clientAlias} is ${current.status}. ${current.meds} ${current.nextAction} ${current.holdReason}`.trim();
  }
  if (name === "write_handoff") {
    const meds = String(args.meds || "").trim() || MEDS_UNSTATED;
    const draft = applyHoldRule({
      id: newId(),
      clientAlias: args.clientAlias || "Client R.",
      aideAlias: args.aideAlias || "Aide",
      visitChange: args.visitChange || "",
      meds,
      risks: args.risks || "",
      nextAction: args.nextAction || "",
      status: "draft",
      holdReason: "",
      receiptAcknowledged: false,
      filed: false,
      createdAt: new Date().toISOString()
    }, `${args.visitChange} ${meds} ${args.risks}`);
    upsertHandoff(state, draft);
    return draft.status === "held"
      ? `Handoff held. ${draft.holdReason}.`
      : "Handoff saved as draft. Ask the aide to confirm.";
  }
  return "Unknown tool.";
}
