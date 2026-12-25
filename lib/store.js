import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const seedPath = join(root, "data", "seed.json");
const runtimeDir = join(root, "data", "runtime");
const runtimePath = join(runtimeDir, "state.json");

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadSeed() {
  return JSON.parse(readFileSync(seedPath, "utf8"));
}

function emptyState() {
  const seed = loadSeed();
  return {
    fictional: true,
    notice: seed.notice,
    callStatus: "idle",
    lastScenario: null,
    transcript: [],
    handoffs: clone(seed.handoffs),
    activeHandoffId: seed.handoffs[0]?.id || null
  };
}

export function loadState() {
  try {
    return JSON.parse(readFileSync(runtimePath, "utf8"));
  } catch {
    const state = emptyState();
    saveState(state);
    return state;
  }
}

export function saveState(state) {
  mkdirSync(runtimeDir, { recursive: true });
  writeFileSync(runtimePath, JSON.stringify(state, null, 2));
}

export function resetState() {
  const state = emptyState();
  saveState(state);
  return state;
}

export function latestHandoff(state) {
  return state.handoffs.find((item) => item.id === state.activeHandoffId) || state.handoffs[0] || null;
}

export function upsertHandoff(state, handoff) {
  const index = state.handoffs.findIndex((item) => item.id === handoff.id);
  if (index >= 0) {
    state.handoffs[index] = handoff;
  } else {
    state.handoffs.unshift(handoff);
  }
  state.activeHandoffId = handoff.id;
  saveState(state);
  return handoff;
}

export function addTurn(state, speaker, text) {
  state.transcript.push({
    speaker,
    text,
    at: new Date().toISOString()
  });
  saveState(state);
}
