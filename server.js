import "dotenv/config";
import express from "express";
import expressWs from "express-ws";
import twilio from "twilio";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  acknowledgeReceipt,
  confirmActiveHandoff,
  getPublicState,
  handleAideText,
  readForNextAide,
  runScenario
} from "./lib/agent.js";
import { addTurn, loadState, resetState } from "./lib/store.js";
import { streamRelayResponse } from "./lib/relay.js";

const { VoiceResponse } = twilio.twiml;
const root = dirname(fileURLToPath(import.meta.url));
const app = express();
expressWs(app);

app.use(express.urlencoded({ extended: false }));
app.use(express.json({ limit: "32kb" }));
app.use(express.static(join(root, "public")));

const hits = new Map();

function rateLimit(req, res, next) {
  const key = req.ip || "local";
  const now = Date.now();
  const windowMs = 60_000;
  const limit = Number(process.env.RATE_LIMIT_PER_NUMBER || 8);
  const recent = (hits.get(key) || []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= limit) {
    res.status(429).json({ error: "Too many requests. Wait a minute and try again." });
    return;
  }
  recent.push(now);
  hits.set(key, recent);
  next();
}

function publicBaseUrl(req) {
  if (process.env.PUBLIC_BASE_URL) return process.env.PUBLIC_BASE_URL.replace(/\/$/, "");
  return `${req.protocol}://${req.get("host")}`;
}

function websocketUrl(req) {
  return publicBaseUrl(req).replace(/^http/, "ws") + "/ws";
}

app.get("/healthz", (_req, res) => {
  res.json({ status: "ok", product: "HandoffLine" });
});

app.get("/api/state", (_req, res) => {
  res.json(getPublicState());
});

app.post("/api/reset", (_req, res) => {
  resetState();
  res.json(getPublicState());
});

app.post("/api/simulate", rateLimit, (req, res) => {
  try {
    const scenario = req.body?.scenario;
    if (scenario === "confirm") {
      res.json(confirmActiveHandoff());
      return;
    }
    if (scenario === "next-aide") {
      res.json(readForNextAide());
      return;
    }
    if (scenario === "acknowledge") {
      res.json(acknowledgeReceipt());
      return;
    }
    if (scenario) {
      res.json(runScenario(scenario));
      return;
    }
    res.json(handleAideText(req.body?.text));
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message || "Simulation failed" });
  }
});

function sendTwiml(req, res) {
  const response = new VoiceResponse();
  const connect = response.connect();
  connect.conversationRelay({
    url: websocketUrl(req),
    welcomeGreeting: "HandoffLine. Tell me the visit, then confirm or correct one detail.",
    interruptible: "any",
    hints: "handoff, insulin, confirm, Client R, missed medication, fall"
  });
  res.type("text/xml");
  res.send(response.toString());
}

app.get("/twiml", sendTwiml);
app.post("/twiml", sendTwiml);

app.ws("/ws", (ws) => {
  let callSid = null;
  const messages = [];
  const maxMs = Number(process.env.MAX_CALL_SECONDS || 180) * 1000;
  const timer = setTimeout(() => {
    try {
      ws.send(JSON.stringify({ type: "end" }));
      ws.close();
    } catch {
      // Call already closed.
    }
  }, maxMs);

  ws.on("message", async (raw) => {
    try {
      const data = JSON.parse(raw);
      const state = loadState();
      if (data.type === "setup") {
        callSid = data.callSid;
        state.callStatus = "live-call";
        addTurn(state, "system", "Live Conversation Relay call connected.");
      } else if (data.type === "prompt" && data.last) {
        addTurn(state, "aide", data.voicePrompt);
        messages.push({ role: "user", content: data.voicePrompt });
        const reply = await streamRelayResponse(ws, callSid, messages);
        messages.push({ role: "assistant", content: reply });
      } else if (data.type === "interrupt") {
        addTurn(state, "system", "Caller interrupted the agent.");
        if (messages.length && messages[messages.length - 1].role === "assistant") {
          messages.pop();
        }
      } else if (data.type === "error") {
        console.log(`[${callSid}] Conversation Relay error`);
      }
    } catch (error) {
      console.error("WebSocket handler error", error.message);
    }
  });

  ws.on("close", () => {
    clearTimeout(timer);
    const state = loadState();
    state.callStatus = "idle";
    addTurn(state, "system", "Call ended.");
  });
});

const port = Number(process.env.PORT || 8787);
app.listen(port, "0.0.0.0", () => {
  resetState();
  console.log(`HandoffLine listening on 0.0.0.0:${port}`);
});
