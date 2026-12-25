# Official constraints — Twilio Voice AI Hackathon

Source of truth: [Devpost](https://twilio.devpost.com/), [Official Rules](https://twilio.devpost.com/rules), [Resources](https://twilio.devpost.com/resources), [Schedule](https://twilio.devpost.com/details/dates). Rechecked December 25, 2026. Anything not published is marked `TBD`.

The rules page and the schedule page agree: submissions end **January 25, 2027, 5:00 PM PT / 8:00 PM ET**.

## Dates

| Item | When |
|---|---|
| Hackathon period | Dec 1, 2026 9:00 AM PT – Jan 25, 2027 5:00 PM PT |
| Submission deadline | **Jan 25, 2027 5:00 PM PT / 8:00 PM ET** |
| Promo-code request deadline | Jan 22, 2027 12:00 PM PT |
| Promo-code fulfillment pause | **Dec 23, 2026 – Jan 4, 2027** |
| Promo codes expire | Jan 25, 2027 5:00 PM PT |
| Judging | Feb 4, 2027 – Feb 16, 2027 |
| Winners announced | Feb 19, 2027 2:00 PM PT |

The project must stay callable, free, and unrestricted for judges until judging ends.

## Eligibility

Open to people above the age of majority, teams, and organizations, with the standard country exceptions in the Official Rules. You are in Toronto, which is eligible. Solo entry is allowed.

Projects must be newly created, or significantly modified after the submission period started. A CareRoute voice rebuild would need a clear "what changed" note. A new HandoffLine build is cleaner.

## What to build

A real-time, interactive voice AI agent using **Conversation Relay** or **Agent Connect** (recommended), or Media Streams or Elastic SIP Trunking.

Choose **one** track:

- **Track 1: The Voice AI Agent** — a phone agent or hotline that does real work.
- **Track 2: The Voice-First NPC** — a distinct character on a live call.

## What to submit

1. Working voice agent on one of the four Twilio voice paths.
2. Text description: what it does, who it is for, how it uses Twilio.
3. Public GitHub, GitLab, or Bitbucket repo with an open-source license visible at the top of the repo page.
4. Demo video **under 3 minutes**, public on YouTube. Judges do not have to watch past 3 minutes.
5. Testing access: a phone number judges can dial, or a hosted trigger for an outbound call, plus login credentials if the app is behind a login wall.
6. Optional architecture write-up.

Video notes from the event page:

- Show a live call working in the first 10 to 15 seconds.
- Write a short script before recording.
- Cut setup, loading screens, and dead air.
- Save the team story for the written description.

Submission character limits: `TBD`.
Counting convention: `TBD`.

## Judging

Stage One is pass/fail: the project reasonably fits the theme and uses the required Twilio voice APIs.

Stage Two uses **five equally weighted criteria**. Official numeric maxima: `TBD`.

1. **Technological Implementation**
2. **Design**
3. **Potential Impact**
4. **Innovation/Idea**
5. **Presentation**

Tie-break order is that list, starting with Technological Implementation.

## Prizes

| Prize | Amount |
|---|---|
| Track 1 1st | $7,500 |
| Track 1 2nd | $3,000 |
| Track 2 1st | $7,500 |
| Track 2 2nd | $3,000 |
| Honorable Mention | $1,500 × 6 |

Each project can win at most one prize.

## Twilio account constraints that change the plan

- A Twilio account is required.
- Free trial accounts **do not include Conversation Relay or Agent Connect**.
- Trial accounts expire 30 days after sign-up.
- Registered entrants may request one $25 promo code. Codes are first-come, first-served and not guaranteed.
- Promo credit covers Twilio usage only.
- Public demo numbers attract fraud. Rate-limit, cap call length, and watch billing.

## Recommended build path

**Conversation Relay.** Extract the official JavaScript sample's call loop. Do not ship its demo product. Keep a text fallback until the account is upgraded.
