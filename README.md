# HandoffLine

A home-care aide calls, confirms the visit, and the next aide hears it.

HandoffLine is a Track 1 entry for the [Twilio Voice AI Hackathon](https://twilio.devpost.com/). An aide who cannot type at the end of a visit calls, dictates the handoff, interrupts to correct a detail, and confirms. A fall or missed critical medication keeps the handoff **held**.

- Spoken correction updates the transcript and the structured handoff together
- Confirmation files the corrected facts
- Missed critical medication stays held for a supervisor
- The next aide can retrieve the handoff only after the aide confirms it, and only if it is confirmed or held

All clients and medications in this repo are fictional.

## Demo

- Local sandbox: [http://127.0.0.1:8787](http://127.0.0.1:8787)
- Live Twilio call: waiting on an upgraded account and a phone number
- Video: coming before submission

## Install / run

```sh
git clone https://github.com/jaimehernan95/handoffline.git
cd handoffline
cp .env.example .env
npm install
npm test
npm start
```

Requires Node 18 or newer. The sandbox runs with no paid keys.

## Use

1. Open the companion page. The card on first load is a sample from the previous shift, not the current call.
2. Click **Routine visit**. The aide first says afternoon tablet, then corrects it to morning tablet. Confirm the corrected handoff.
3. Click **Missed insulin**, confirm, and check that the hold stays. Then click **Next aide hears it**.

## How it works

The companion page can run the visit in a labeled sandbox. After Twilio is upgraded, a phone call hits `POST /twiml`, Conversation Relay streams the call, and the same hold rule writes the handoff. OpenAI is used only when `OPENAI_API_KEY` is present.

## Limitations

- Trial Twilio accounts cannot use Conversation Relay.
- The sandbox is labeled and is not a live phone call.
- This is a hackathon demo, not a clinical system.

## Security

Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

MIT
