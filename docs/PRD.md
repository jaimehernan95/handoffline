# PRD: HandoffLine

**Status:** building. Idea and kickoff approved. LLM: OpenAI when a key is present; sandbox otherwise.  
**Hackathon:** Twilio Voice AI Hackathon, Dec 1, 2026 – Jan 25, 2027, 5:00 PM PT  
**Target track:** Track 1, The Voice AI Agent

## Score Plan (Use the Published Event Rubric)

Official maxima are `TBD`. Criteria are equally weighted. Planning estimates that need a numeric max are also `TBD`. Readiness is internal only.

| Official criterion | Max points | Evidence | Biggest gap | Readiness (0–4) | Planning estimate |
|---|---:|---|---|---:|---|
| Technological Implementation | TBD | Live Conversation Relay call, barge-in, tool write, hold rule | Upgraded Twilio account and public WebSocket | 2 | TBD |
| Design | TBD | Short turns, spoken read-back, correction, clean end | Voice prompt length | 2 | TBD |
| Potential Impact | TBD | Next aide hears the confirmed or held handoff | No invented time-saved numbers | 2 | TBD |
| Innovation/Idea | TBD | Hands-free charting with a hold, not a booking bot | Must stay off the nurse-FAQ path | 2 | TBD |
| Presentation | TBD | Video opens on the live call; card shows the result | Companion page must stay secondary | 2 | TBD |

---

## 1. The 10-Word Hook
> **A home-care aide calls, confirms the visit, and the next aide hears it.**

---

## 2. Problem & Quantified Pain (Why Judges Care)
- **Who Hurts:** a home-care aide leaving a visit with gloves on, often about to drive.
- **The Pain Today:** visit notes wait until the aide can type. The next aide starts cold, or the note is late and incomplete.
- **Measurable Cost:** `TBD`. Do not invent minutes saved. The demo proves the artifact: a confirmed or held handoff.

---

## 3. The 90-Second Golden Demo Path (Build ONLY For This)

1. **Trigger (0:00–0:20):** Judge dials the Twilio number, or uses the Call-me action. The agent answers. A seeded fictional client is already on the companion page.
2. **Call (0:20–1:00):** The aide reports the visit, interrupts to correct one field, and hears the read-back. One seeded case includes a missed critical med, so the hold rule fires.
3. **Result (1:00–1:30):** The companion page shows the handoff card as `confirmed` or `held`. A second short call, or a one-click "next aide" action, reads the same card back.

---

## 4. P0 Scope (Must Work Live in Demo — Max 3 Items)
- [ ] **P0-1:** Inbound Conversation Relay call with interruption and a short spoken read-back.
- [ ] **P0-2:** Tool write of the handoff record, including the hold rule for a fall or missed critical med.
- [ ] **P0-3:** Companion page shows the live transcript and the resulting card, with a text fallback if Twilio is not upgraded yet.

---

## 5. Explicit Non-Goals ("Do Not Touch" Kill List)
- No CareRoute clinic scheduler, maps, or 3-agent pipeline story
- No Owl Air, Hoot, coffee-shop, or generic support-bot copy
- No Gemini Live + Media Streams bridge as the product
- No real patient data, real agency names, or unsourced savings numbers
- No custom login, billing, or multi-tenant admin
- No shipping the Conversation Relay starter demo as our product

---

## 6. Tech Stack & Fallback Strategy
| Layer | Primary Choice | Instant Fallback (`DEMO_SANDBOX=true`) |
|---|---|---|
| **Frontend / UI** | Playbook `ui-starter`, then Twilio Paste look | Seeded handoff card already on screen |
| **Backend / API** | Node.js WebSocket server for Conversation Relay | Text simulator of the same agent tools |
| **AI / Sponsor Tech** | Conversation Relay + one text LLM (OpenAI, Anthropic, or Gemini) | Recorded golden transcript and card |
| **Store** | Local JSON or SQLite for the demo | Same seeded fictional records |
| **Hosting** | Public HTTPS host with WebSocket support | Local backup video of the live call |
