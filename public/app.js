const statusLine = document.getElementById("call-status");
const phoneLine = document.getElementById("phone-line");
const transcriptEl = document.getElementById("transcript");
const resultCard = document.getElementById("result-card");
const input = document.getElementById("input-text");

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function setBusy(message) {
  statusLine.textContent = message;
}

function transcriptText(state) {
  return (state.transcript || []).map((turn) => `${turn.speaker}: ${turn.text}`).join("\n");
}

function correctionDiff(state) {
  const text = transcriptText(state);
  if (/afternoon tablet/i.test(text) && /morning tablet/i.test(text)) {
    return "Correction: Afternoon tablet → Morning tablet";
  }
  if (/morning tablet/i.test(text) && /evening insulin/i.test(text)) {
    return "Correction: Morning tablet → Evening insulin missed";
  }
  return "";
}

function renderReadiness(state) {
  const phonePill = document.getElementById("phone-pill");
  const sandboxPill = document.getElementById("sandbox-pill");
  if (state.phoneNumber) {
    phonePill.textContent = `Voice number ${state.phoneNumber}`;
    phonePill.className = "pill is-ok";
  } else {
    phonePill.textContent = "Voice number pending";
    phonePill.className = "pill is-wait";
  }
  sandboxPill.hidden = !state.sandbox;
}

function renderLoop(state) {
  const handoff = state.handoff;
  const sample = Boolean(state.sampleOnFile);
  const text = transcriptText(state);
  const dictated = !sample && Boolean(state.transcript && state.transcript.length);
  const corrected = dictated && (/correction noted|not the afternoon|not the morning/i.test(text) || handoff?.status === "draft");
  const filed = Boolean(
    !sample &&
    handoff &&
    (handoff.status === "confirmed" || handoff.status === "held") &&
    state.callStatus !== "awaiting-confirm"
  );
  const received = Boolean(!sample && handoff?.receiptAcknowledged);
  const held = handoff?.status === "held";
  let current = "";
  if (received) current = "received";
  else if (filed) current = "filed";
  else if (corrected) current = "corrected";
  else if (dictated) current = "dictated";

  document.querySelectorAll("#loop [data-step]").forEach((item) => {
    const step = item.dataset.step;
    const done = { dictated, corrected, filed, received }[step];
    item.classList.toggle("is-done", Boolean(done) && step !== current);
    item.classList.toggle("is-current", step === current);
    item.classList.toggle("is-held", step === "filed" && filed && held);
    if (step === "filed") item.textContent = filed && held ? "Held" : "Confirmed or held";
  });
}

function render(state) {
  const handoff = state.handoff;
  renderReadiness(state);
  renderLoop(state);
  const statusMap = {
    "live-call": "Live Conversation Relay call in progress.",
    "sandbox-call": "Sandbox call in progress. This is not a live Twilio call.",
    "awaiting-confirm": "Waiting for the aide to confirm the corrected handoff.",
    complete: handoff && handoff.status === "held"
      ? "Handoff held. The next aide can retrieve the hold."
      : "Handoff filed. The next aide can retrieve it.",
    idle: state.sandbox
      ? "Sandbox ready. Live Conversation Relay starts after Twilio is upgraded."
      : "Ready for a live call."
  };
  statusLine.textContent = statusMap[state.callStatus] || statusMap.idle;
  phoneLine.textContent = state.phoneNumber
    ? `Judges can dial ${state.phoneNumber}.`
    : "No live number yet. Use the call buttons below until Twilio is upgraded.";

  document.querySelectorAll("[data-scenario]").forEach((button) => {
    const selected = button.dataset.scenario === state.lastScenario;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", selected ? "true" : "false");
  });

  transcriptEl.innerHTML = "";
  if (!state.transcript.length) {
    const item = document.createElement("li");
    item.textContent = state.sampleOnFile
      ? "No call yet. The card below is a sample from the previous shift, not this call."
      : "No call yet.";
    transcriptEl.appendChild(item);
  } else {
    for (const turn of state.transcript) {
      const item = document.createElement("li");
      item.innerHTML = `<span class="speaker">${escapeHtml(turn.speaker)}:</span> ${escapeHtml(turn.text)}`;
      transcriptEl.appendChild(item);
    }
  }

  resultCard.classList.remove("is-held", "is-confirmed");
  const diffEl = document.getElementById("correction-diff");
  if (!handoff) {
    document.getElementById("result-kicker").textContent = "No handoff";
    document.getElementById("result-title").textContent = "Run a visit";
    document.getElementById("handoff-grid").innerHTML = "";
    diffEl.hidden = true;
    document.getElementById("result-next").textContent = "Next: run the 60-second demo.";
    return;
  }

  const held = handoff.status === "held";
  const sample = Boolean(state.sampleOnFile);
  if (held) resultCard.classList.add("is-held");
  else if (handoff.status === "confirmed" && !sample) resultCard.classList.add("is-confirmed");
  document.getElementById("result-kicker").textContent = sample
    ? "Sample from previous shift"
    : held
      ? "Held handoff"
      : `${handoff.status} handoff`;
  document.getElementById("result-title").textContent = sample
    ? "Already on file"
    : held
      ? "Held for supervisor"
      : handoff.status === "draft"
        ? "Corrected draft, waiting for confirm"
        : handoff.receiptAcknowledged
          ? "Received by the next aide"
          : "Confirmed for the next aide";
  const diff = sample ? "" : correctionDiff(state);
  diffEl.hidden = !diff;
  diffEl.textContent = diff;
  document.getElementById("handoff-grid").innerHTML = `
    <dt>Client</dt><dd>${escapeHtml(handoff.clientAlias)}</dd>
    <dt>Aide</dt><dd>${escapeHtml(handoff.aideAlias)}</dd>
    <dt>Visit</dt><dd>${escapeHtml(handoff.visitChange)}</dd>
    <dt>Meds</dt><dd>${escapeHtml(handoff.meds)}</dd>
    <dt>Risks</dt><dd>${escapeHtml(handoff.risks)}</dd>
    <dt>Next action</dt><dd>${escapeHtml(handoff.nextAction)}</dd>
    <dt>Status</dt><dd>${escapeHtml(handoff.status)}${handoff.holdReason ? ` — ${escapeHtml(handoff.holdReason)}` : ""}</dd>
    <dt>Receipt</dt><dd>${handoff.receiptAcknowledged ? "Next aide acknowledged" : "Not acknowledged yet"}</dd>
  `;
  document.getElementById("result-next").textContent = sample
    ? "Next: run Routine visit. This sample is not the current call."
    : held && handoff.status === "held" && state.callStatus === "awaiting-confirm"
      ? "Next: confirm the corrected hold."
      : held
        ? handoff.receiptAcknowledged
        ? "Next: the hold stays. Reset the demo or run Routine visit."
        : "Next: click Next aide hears it, then acknowledge. The hold stays."
        : handoff.status === "draft"
          ? "Next: confirm the corrected handoff."
          : handoff.receiptAcknowledged
          ? "Next: run Missed insulin, or reset the demo."
          : "Next: click Next aide hears it, then Next aide acknowledges.";
}

async function loadState() {
  const response = await fetch("/api/state");
  render(await response.json());
}

async function postSimulate(body) {
  setBusy("Working the handoff...");
  const response = await fetch("/api/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) {
    setBusy(data.error || "The handoff failed. Try again.");
    return;
  }
  render(data);
}

document.getElementById("demo-btn").addEventListener("click", () => {
  postSimulate({ scenario: "routine" });
});

document.querySelectorAll("[data-scenario]").forEach((button) => {
  button.addEventListener("click", () => postSimulate({ scenario: button.dataset.scenario }));
});

document.getElementById("send-btn").addEventListener("click", () => {
  postSimulate({ text: input.value });
});

document.getElementById("confirm-btn").addEventListener("click", () => {
  postSimulate({ scenario: "confirm" });
});

document.getElementById("reset-btn").addEventListener("click", async () => {
  const response = await fetch("/api/reset", { method: "POST" });
  render(await response.json());
});

loadState().catch(() => {
  setBusy("The companion page could not load the handoff. Refresh and try again.");
});
