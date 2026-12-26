# HandoffLine — continue from here

Saved: Friday, December 25, 2026, evening ET.  
Return plan: about three days later, around December 28, 2026.  
This file is a factual snapshot of work done so far. Do not treat it as a score.

## What this project is

- Product: **HandoffLine**
- Event: [Twilio Voice AI Hackathon](https://twilio.devpost.com/), Track 1
- Deadline: January 25, 2027, 5:00 PM PT / 8:00 PM ET
- Judging window: February 4–16, 2027
- Local folder: `/Users/jaimehernan/Downloads/twilio-voice-ai-hackathon`
- Public repo: [https://github.com/jaimehernan95/handoffline](https://github.com/jaimehernan95/handoffline)
- Public site: [https://handoffline.onrender.com](https://handoffline.onrender.com)
- Health: [https://handoffline.onrender.com/healthz](https://handoffline.onrender.com/healthz)
- State API: [https://handoffline.onrender.com/api/state](https://handoffline.onrender.com/api/state)

Hook: a home-care aide calls, confirms the visit, and the next aide hears it.

All demo clients and medications are fictional. This is not a clinical system.

## What is done

- Kickoff docs exist: `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/UI.md`, `docs/SECURITY_CHECKLIST.md`, `docs/CHECKLIST.md`, `docs/RULES.md`
- Sandbox companion page and Node server run locally
- Hold rule is in code: missed critical medication or a fall stays held after confirm
- Correction path: afternoon tablet can be corrected to morning tablet, then confirmed
- Custom dictation with no medication now records `Not stated—please clarify` and cannot be confirmed
- Model `write_handoff` cannot mark a note confirmed
- Next-aide retrieval only returns confirmed or held notes
- Next aide can acknowledge receipt; a hold stays held after receipt
- Tests: `tests/hold.test.js`, `tests/correction.test.js`, `tests/trust.test.js`
- Public GitHub repo with MIT license, README, SECURITY.md, CI
- Render Web Service blueprint in `render.yaml`
- Public Render site is up. `/healthz` returns ok
- Local ngrok tunnel was used: `https://sustainer-wake-stylus.ngrok-free.dev`
- OpenAI key worked locally
- `/twiml` returns Conversation Relay TwiML

## Git state at save time

- Working branch: `cursor/render-web-service`
- Latest pushed commit: `78416ac` — Stop invented medications and keep confirmation under app control.
- `main` is still at `aadbfe5` — Add the HandoffLine sandbox and public-repo launch files.
- Render is serving the older `main` UI, not the trust/receipt branch
- Untracked leftover: `docs/DEVPOST.md` (Devpost draft, not committed)
- Do not commit `.env`, `.hackathon-playbook/`, or secrets

## What is not done

- Live phone call has **not** been tested
- Twilio account was still Trial
- `TWILIO_PHONE_NUMBER` was empty
- Promo-code fulfillment was paused through January 4, 2027
- Conversation Relay cannot run on a trial Twilio account
- YouTube demo under 3 minutes is not recorded
- Devpost is not submitted
- Screenshots for the submission are not taken
- Branch fixes are not merged to `main`, so the public Render page still lacks receipt and the newer sandbox honesty line

## Production check on December 25, 2026

Read-only check of the live Render site:

- Page loads
- `/healthz` reports healthy
- Previous-shift sample is labeled
- `/api/state` reported `sandbox: true`, empty `phoneNumber`, and `liveReady: true`
- The live page still had no **Next aide acknowledges** button
- The live page still used the older `main` code

`liveReady: true` currently means some Twilio env vars and `PUBLIC_BASE_URL` are present. It does **not** mean a judge can dial a number.

## Copilot review recorded on December 25, 2026

The review said the Render site is live, but the voice line is not. Highest-priority items it named:

1. Make readiness truthful: Demo site online, Voice number pending, Sandbox examples are simulated
2. Do not invent “Medication reported as given”; keep confirmation and retrieval under app state
3. Give judges one clear path: tighter intro, a primary demo action, and a visible correction such as Afternoon tablet → Morning tablet

Best differentiator it named: closed-loop shift handoff — dictated → corrected → confirmed → received — with a supervisor hold that survives receipt.

Remaining judging blocker it named: a dialable number, or a hosted trigger that actually starts an outbound call. Scenario buttons are simulations.

Note: item 2 was already fixed on `cursor/render-web-service` in `78416ac`. The public Render site was still on older `main` when that review was written.

## Phone, credits, and waiting

Waiting on Twilio upgrade / promo credit / phone number. Until that exists, a real Conversation Relay call cannot be shown.

Work that can still happen while waiting:

- Companion-page visualization
- Merge or deploy the trust/receipt branch
- Honest readiness labels
- Demo script, screenshots of the sandbox path, README polish

On December 25 evening, the local companion page was updated, but not committed:

- Readiness pills: Demo site online, Voice number pending, Sandbox examples are simulated
- A primary **Run 60-second demo** button
- A visible loop: Dictated → Corrected → Confirmed or held → Received
- A correction line such as `Afternoon tablet → Morning tablet`
- Held cases keep the hold after receipt

That local UI is at `http://127.0.0.1:8787`. The public Render site is still the older `main` page until this work is committed, pushed, and deployed.

Work that cannot finish until the number exists:

- Live inbound or outbound Twilio call
- YouTube video that opens on a live call
- Final Devpost submit

## What you do when you return

1. Check whether the Twilio promo code or upgrade arrived.
2. If yes: redeem it, get a number, point the voice webhook at the public `/twiml` URL, keep the number live through February 16, 2027.
3. Place a real call. Confirm correction, confirm, hold, next-aide retrieval, and receipt.
4. Take screenshots of the companion page.
5. Record a YouTube demo under 3 minutes. Put the product on screen in the first 10 seconds. Open on the live call if the number works.
6. Finish Devpost. Do not submit before the live path is tested, unless the deadline forces a labeled sandbox fallback.
7. Keep secrets in local `.env` only. If a key was ever pasted into chat, rotate it.

## Local processes

- Local app: `http://127.0.0.1:8787` via `npm start`
- Terminal 1 in the earlier session was **ngrok**, not Grok. It does not consume Grok tokens.
- The local Node server also does not consume Grok tokens.
- Both can be stopped with Ctrl+C. Render stays up without them.
- Restart later with `npm start` and, if needed, `ngrok http 8787`.

## Similar projects looked at on December 25, 2026

These are references for look and demo shape. Do not copy their products.

| Project | What it is | Live page | Look vs HandoffLine |
|---|---|---|---|
| [ShiftHandoff](https://shift-hand-off.vercel.app) | Bedside nurse SBAR handoff, voice or typed | Yes | Closest care-handoff UI. Ward board, sample reports, SBAR card. Not a Twilio phone agent. |
| [SignalRoom](https://signalroom-voice-agent.vercel.app) | Twilio Conversation Relay incident commander | Yes | Dark ops dashboard: Call Me Now, live transcript, incident board. Same Twilio path, different product. |
| [RelayDispatch](https://sidsri14.github.io/twilio-relay-dispatch/) | Track 1 Conversation Relay dispatcher | GitHub Pages simulator | Call panel, barge-in, keypad, ticket result. Dark simulator, not a care card. |
| [AegisDispatch](https://aegis-dispatch-yjkf.onrender.com) | Track 1 emergency dispatch | Yes | Dense mission-control UI: WebRTC call, map, latency, tool JSON. Too much dashboard for this golden path. |
| [ARC Line](https://arcline.vercel.app) | 2025 Twilio hackathon winner hotline | Yes | Product site built around a real phone number. Companion page is secondary to the call. |
| [BOLORA](https://github.com/RupamDev078/BOLORA) | Home-caregiver voice handover | Local only | Same user: home caregiver. Speak, review, prepare handover. No public Twilio demo found. |
| [Twilio ConversationRelay demo](https://github.com/twilio-samples/conversationrelay-ai-demo) | Official sample | Local | Paste UI and Call-me action. Do not ship its support/booking product. |

HandoffLine’s current page is a clean starter card. It is simpler than ShiftHandoff and the Twilio ops dashboards. The playbook still wants one task, one action, and a readable result. The useful upgrade is to make the handoff loop visible, not to copy a mission-control dashboard.

## Secrets

Do not paste Auth Tokens, API keys, or `.env` values into chat, GitHub, or this file.
