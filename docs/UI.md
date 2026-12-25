# UI Brief: HandoffLine

Pending approval. Start from `.hackathon-playbook/ui-starter/`. Keep that layout: one task, one action, a readable result. Then apply the Twilio look. Do not start from a blank page. Do not ship the Conversation Relay starter demo.

## Product and audience
- **Primary user:** a home-care aide, and a judge who will also watch the companion page.
- **Their most important task:** finish a visit handoff by phone and see whether it is confirmed or held.
- **Demo moment:** within 10 seconds, a live call is in progress and a handoff card is visible.

## Main flow
1. **Start:** first load already shows a seeded fictional handoff, the Twilio number, and one Call action.
2. **Work:** live transcript updates while the aide speaks and interrupts.
3. **Result:** the card shows `confirmed` or `held`, with the hold reason if any.

## Screen and content hierarchy
- **Primary screen:** companion page with number, transcript, and result card.
- **Primary action:** Call, or dial the number.
- **Supporting information:** fictional-data label, hold reason, next-aide read-back.
- **Remove for the demo:** settings panels, voice sliders, login, architecture lecture, starter sample copy.

## Visual direction
- **Starter:** `.hackathon-playbook/ui-starter/`
- **Event look:** extract Twilio Paste colors, type, buttons, and cards from [twilio-labs/paste](https://github.com/twilio-labs/paste). Extract Conversation Relay plumbing from [twilio-samples/ai-phone-agent-conversation-relay-javascript](https://github.com/twilio-samples/ai-phone-agent-conversation-relay-javascript). Leave Owl Air / Hoot copy behind.
- **Mood:** calm clinical operations, not a chatbot toy. Twilio judges should recognize Paste without seeing a cloned Twilio marketing page.
- **Color and type:** Paste tokens after kickoff approval. Until then, keep ui-starter structure.
- **Layout:** call status and card get the most space. Transcript is secondary.
- **Data presentation:** status is a word plus a label, not color alone. `held` must be obvious.

## States and accessibility
- [ ] Loading state says the call is connecting.
- [ ] Empty, success, held, and error states each say what to do next.
- [ ] Main flow works at phone and laptop widths.
- [ ] Text and controls are readable; color is not the only status signal.
- [ ] Controls have labels, visible focus, and keyboard support.
- [ ] Motion is brief and skippable.

## Demo readiness
- [ ] Seeded fictional handoff is on screen at first load.
- [ ] Browser tab title is `HandoffLine`.
- [ ] Text fallback works if Twilio or the LLM key is missing.
- [ ] No secrets or real patient data appear in screenshots.
- [ ] No unsourced precise savings numbers.
- **Known limitation to explain:** demo clients and meds are fictional. This is not a clinical system.
