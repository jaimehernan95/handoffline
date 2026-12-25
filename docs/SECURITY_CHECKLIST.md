# Hackathon Security Checklist: HandoffLine

Practical release check, not a compliance certificate. Pending build.

**Owner:** Jaime Achircano · **Date:** 2026-12-25 · **Environment:** planning

## 1. Quick release gate
- [x] **Secrets:** `.env` ignored; only `.env.example` committed. Scan before public push.
- [ ] **Dependencies:** lockfile committed; audit after the first install.
- [ ] **Inputs:** validate Relay events, tool arguments, and simulate payloads on the server.
- [ ] **Injection and output:** no shell or HTML built from caller speech.
- [ ] **Access control:** companion page is a public demo of fictional records only. No hidden admin write path.
- [ ] **Abuse limits:** cap call length, rate-limit by caller number, validate Twilio signatures, set LLM timeouts.
- [ ] **Data and database:** N/A for Supabase unless we add it. If added, RLS on, no service-role key in the browser.
- [ ] **Errors and logs:** no Auth Token, API keys, or full caller numbers in client errors.
- [ ] **Deployment:** HTTPS required for Twilio webhooks.
- [ ] **Public demo:** fictional clients only; test signed-out.

## 2. Add when the feature applies
- [ ] **Authentication/session:** N/A if judges dial a public number with no login. If a Call-me page exists, it must not expose keys.
- [ ] **Uploads:** N/A. No file uploads in P0.
- [ ] **User-controlled URLs / webhooks:** Twilio webhook only; reject unsigned requests in production.
- [ ] **AI / agents:** keys stay on the server; tools are allowlisted (`write_handoff`, `hold_handoff`, `read_handoff`); hold is a code rule; caller speech is untrusted.
- [ ] **AI-assisted development:** do not paste Twilio tokens into chat or the repo.
- [ ] **Payments / sensitive data:** N/A. No payments. No real health records.
- [ ] **Cross-origin/browser protections:** review CORS on the companion page API.

## 3. Five-minute threat check
- **Most valuable data or action:** Twilio credentials, LLM keys, and the public phone number's billable minutes.
- **Likely abuse path:** anyone who finds the demo number can place long or repeated calls and burn the promo credit.
- **Highest-impact mitigation tested:** not yet. Plan: signature validation, call-length cap, per-number rate limit, billing alert.
- **Known risk accepted for demo:** a public number must stay reachable for judges through February 16, 2027. Contain with caps and monitoring.

## 4. Evidence and follow-up
| Check / finding | Evidence or reproduction | Severity | Owner | Status |
|---|---|---|---|---|
| Public number toll fraud | Place repeated calls after deploy | High | Jaime | Follow-up |
| Unsigned webhook | POST `/twiml` without Twilio signature | High | Jaime | Follow-up |
| Secret in repo | Secret scan before first public push | High | Jaime | Follow-up |
