# Execution checklist — Twilio Voice AI Hackathon

Deadline: January 25, 2027, 5:00 PM PT / 8:00 PM ET.  
Rules page and schedule page agree on that deadline.  
Judging access must remain available through February 16, 2027.

## Gate 0: Pre-coding lock

- [x] Eligibility and deadline locked from the rules page and the schedule page.
- [x] Rubric and submission rules recorded in [`docs/RULES.md`](RULES.md). Numeric maxima: TBD. Criteria equally weighted.
- [x] Five ideas compared in [`docs/IDEAS.md`](IDEAS.md). Default recommendation: HandoffLine.
- [x] Idea approved by you: HandoffLine.
- [x] Signature moment named: live call, spoken read-back, confirmed or held card.
- [x] Rubric evidence scorecard drafted in [`docs/PRD.md`](PRD.md). No invented official scores.
- [x] Build-evidence plan: live call, interruption, tool result, Twilio path named in the video.
- [ ] Submission text drafted after idea approval. Character limit: TBD.
- [x] Track mapped: Track 1, with Track 2 as the alternate prize pool.
- [x] 10-word hook written in the PRD.
- [x] `docs/PRD.md` drafted, pending approval.
- [x] `docs/ARCHITECTURE.md` drafted, pending approval.
- [x] Playbook UI kit loaded into `.hackathon-playbook/`.
- [x] Event look chosen: Conversation Relay sample for plumbing, Twilio Paste for look. Starter demo product will not ship.
- [x] `docs/UI.md` drafted.
- [x] `docs/SECURITY_CHECKLIST.md` drafted.
- [x] Text / sandbox fallback planned until Twilio is upgraded.
- [x] Skills bootstrapped and playbook loaded. `AGENTS.md` updated.
- [x] `.gitignore` ignores `.env` and `.hackathon-playbook/`. `.env.example` exists.
- [ ] YouTube upload access, 1080p recorder, and mic check confirmed.
- [x] Kickoff docs approved. User said "lets start".

## Gate 1: First live path

- [x] UI starts from `.hackathon-playbook/ui-starter/`, then Twilio Paste look.
- [x] First load shows a seeded fictional handoff, not an empty form.
- [x] Browser title and README use `HandoffLine`.
- [x] Text-only agent completes the golden path.
- [ ] Conversation Relay answers a real call after Twilio upgrade.
- [ ] Early public deploy.

## Gate 2: Real Twilio + model

- [ ] Interruptions work.
- [ ] Hold rule is real code.
- [ ] Call-length cap, rate limit, and Twilio signature validation are on.
- [ ] Kill-switch: anything not working by January 18 is cut or mocked.

## Gate 3: Launch and pitch

- [ ] `github-launch`: public repo, MIT license visible, README, SECURITY.md, CI, secret scan. Do not publish `.hackathon-playbook/`.
- [ ] Video opens on a live call within 10–15 seconds and stays under 3 minutes. No name intro.
- [ ] Judges can dial the number with no login wall.
- [ ] Submit a day early.

## Gate 4: After judging

- [ ] Run `hackathon-retro`.
