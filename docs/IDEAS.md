# Five ideas compared against the published rubric

Official criteria are equally weighted. Numeric maxima are `TBD`, so this file does **not** invent point totals. Nothing is built yet, so every idea is a plan.

Recommended pick: **Idea 1, HandoffLine**.

Idea locked: **HandoffLine**. Kickoff docs assume that idea. Application code still waits for kickoff approval.

---

## Idea 1 — HandoffLine (Track 1) — recommended

A home-care aide leaving a client's home calls a Twilio number, dictates the visit, interrupts to correct a detail, and confirms a structured handoff. If the aide reports a fall or a missed critical med, the handoff stays **held**.

- **User:** a home-care aide at the curb, gloves on, unable to type.
- **Record:** visit handoff — client alias, what changed, meds given or missed, risks, next action, status (`draft` / `held` / `confirmed`).
- **Decision:** confirm the read-back, correct a field, or hold the visit for a supervisor.
- **Signature:** the spoken read-back, then a confirmed or held card the next aide can hear.
- **Rubric fit:** one live call can show Conversation Relay, barge-in, a tool write, and a hold. That is a decision, not a support FAQ. CareRoute's useful lesson is the hold, without resubmitting CareRoute.

| Criterion | Official max | Evidence this idea can show | Biggest gap |
|---|---|---|---|
| Technological Implementation | TBD, equal weight | Live Relay call, interruption, tool write, hold rule | Need upgraded Twilio and a public WebSocket |
| Design | TBD, equal weight | Short turns, read-back, correction, clean hang-up | Prompt must stay short enough for a phone |
| Potential Impact | TBD, equal weight | Next aide hears the confirmed handoff | Do not invent hours saved |
| Innovation/Idea | TBD, equal weight | Hands-free charting with a hold, not a booking bot | Must not drift into a nurse chatbot |
| Presentation | TBD, equal weight | First 10–15s: phone answers, aide speaks, card appears | Companion page stays secondary |

Internal readiness today: **2** on every criterion.

Trade-off: fictional clients only. No real patient data.

---

## Idea 2 — CareRoute Call (Track 1)

A parent calls after 6 PM. The agent collects the problem. If the caller says chest pain or trouble breathing, it refuses a clinic booking and tells them to call 911.

- **User:** a parent at night with a sick child and no open clinic.
- **Record:** intake note plus booking or 911 redirect.
- **Decision:** book a morning slot, or redirect to 911.
- **Signature:** the 911 override, spoken and shown on the card.
- **Rubric fit:** reuses CareRoute's strongest moment. Impact and Design can work. Innovation is the weak criterion: this is still a triage hotline, and this event asks projects to go beyond a standard support bot.

| Criterion | Official max | Evidence this idea can show | Biggest gap |
|---|---|---|---|
| Technological Implementation | TBD, equal weight | Relay + intake tools + override rule | Same stack as many care bots |
| Design | TBD, equal weight | Calm triage, clear next step | Easy to sound like a phone tree |
| Potential Impact | TBD, equal weight | Parent gets a booking or a 911 redirect | Medical-advice risk |
| Innovation/Idea | TBD, equal weight | The override is strong; the category is crowded | Looks like CareRoute on a phone |
| Presentation | TBD, equal weight | Live call can open on the override | Disclaimer can eat the first 15 seconds |

Internal readiness today: **2**.

---

## Idea 3 — PermitVoice (Track 1)

A Toronto contractor on a job site calls to ask whether the work needs a permit. The agent asks the job questions, reads a checklist, and books a demo inspection slot.

- **User:** a contractor who cannot fill a city form from a ladder.
- **Record:** job facts, permit checklist, inspection request.
- **Decision:** permit likely required or not, then book or send the checklist.
- **Signature:** the checklist read back from the answers given.
- **Rubric fit:** local and concrete. Must label the rules as seeded demo data, not City of Toronto advice.

Internal readiness today: **2**. Biggest gap: a long interview, and no official municipal authority.

---

## Idea 4 — Night Desk (Track 2)

A caller dials a hotel night desk and talks to a clerk running a mystery. The clerk stays in character, remembers clues, and changes the story when interrupted.

- **User:** a caller who wants a story they can steer by phone.
- **Record:** clues, choices, current scene.
- **Decision:** which lead to follow next.
- **Signature:** the clerk recalls a clue from earlier in the call.
- **Rubric fit:** Track 2 rewards a memorable callback. The event page already suggests a mystery hotline, so originality is the risk. ARC Line won a smaller Twilio hotline challenge with a character world; this track will attract similar entries.

Internal readiness today: **2**.

---

## Idea 5 — HoldCall (Track 1), not recommended as the product

A developer-facing line that demonstrates recovery from known Gemini Live + Twilio audio failures: silence watchdog, echo guard, short-utterance retry.

- **User:** a builder integrating phone audio with a live model.
- **Record:** call health events.
- **Decision:** retry, fall back to text, or end the call.
- **Signature:** a frozen call that recovers.
- **Rubric fit:** Technological Implementation could look deep. The hook is the stack. Impact and Innovation suffer because the caller is not a person with a job to finish. Conversation Relay already covers much of this path.

Internal readiness today: **1** as a product idea. Keep the watchdog as an engineering fallback, not the submission.

---

## Why HandoffLine is still the default

It is phone-native, it ends in a record someone can sign or hold, and it can open the video on a live call. CareRoute taught us to lead with that decision. Prior Twilio winners led with a named caller and a call worth making again.

Approve Idea 1, or name another idea, before application code starts.
