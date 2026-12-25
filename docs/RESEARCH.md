# Research notes for idea choice

These notes inform the idea. They are not official Twilio scores.

## What this event will be crowded with

About 8,241 people were listed on the event page on December 25, 2026. The official starters and sample apps already cover coffee shops, booking, and support. Innovation asks whether the project goes beyond a standard support bot.

## Previous Twilio voice winners, pattern only

Copy the pattern. Do not copy the product.

| Project | Why it stood out | Pattern to keep |
|---|---|---|
| [ARC Line](https://jasonrundell.com/projects/arcline-twilio-hackathon), Twilio Hotline Challenge 2025 | One number, a named character, a caller who wants to phone back | Memorable call, Conversation Relay, a public page beside the call |
| [Florence 2026](https://devpost.com/software/florence-2026), Twilio-sponsored elder-care hack | Voice intake that ends in a structured referral, with rules for emergencies | The call does work; critical actions stay in tools, not free-form model text |
| Civic Bot, Best Use of Twilio 2025 | A specific person navigating a maze of services by phone | Named user, real access problem |
| TalkCRM, ElevenLabs hackathon 2025 | Hands-free work: call, ask, update a record | Voice is the interface because the user's hands are busy |

## CareRoute, our last hackathon

[CareRoute](https://devpost.com/software/careroute-6rput9) had a real after-hours care problem and a working 911 override. It missed the top 10 because the public story sold a 3-agent pipeline, the video opened with an intro, and the first screen was an empty form.

A CareRoute voice v2 is allowed by the Twilio rules if it is newly built or significantly modified during this submission period. It is still a weak default here: this rubric punishes a standard support or triage bot, and medical advice is a demo risk.

Keep CareRoute's useful piece: a **hold / override signature**. If a caller reports a fall or a missed critical med, the record stays held until a person confirms it.

## Google / Gemini + Twilio issues

Public reports exist for bridging Twilio audio into Gemini Live or ADK:

- [ADK issue 1283](https://github.com/google/adk-python/issues/1283): Twilio 8 kHz µ-law audio must be converted or the live model can hang.
- Gemini Live forum and cookbook issues: echo self-interruptions, short "yes/no" misses, mid-call freezes, premature turn completion.

Those are real engineering problems. They are a poor hackathon product for this event:

- The hook would be the stack, which the kickoff rules reject.
- The recommended path is Conversation Relay, which already handles speech, turn-taking, and interruptions.
- Judges score a live call people want to make, not a bug-fix write-up.

Use Gemini, OpenAI, or Anthropic as the text model behind Conversation Relay. Do not spend the build on a Media Streams + Gemini Live bridge unless Conversation Relay is blocked.

## Build path

Extract Conversation Relay plumbing from the official JavaScript sample. Extract Twilio Paste colors, type, and cards. Do not ship Owl Air, Hoot, or the starter booking demo.
