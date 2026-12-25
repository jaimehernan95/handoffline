# What to create in Twilio

You do **not** need a separate Twilio sandbox product. The companion page already has a local sandbox. Conversation Relay is not available on a trial account.

Do not paste any secret into chat, Discord, or GitHub.

## If a key was pasted into chat

Delete that API key in Twilio Console immediately. A pasted secret is exposed. Create a new key and put the new values only in local `.env`.

## Create now

1. **Restricted API key in United States (US1)**  
   Twilio Console → Account → API keys & tokens  
   - Region: **United States (US1)**. Restricted keys exist only in US1.  
   - Name: `handoffline-hackathon`  
   - Type: **Restricted**  
   - Permissions: Voice read/write, Phone Numbers read/update, Usage Records read  
   - Copy the SID (`SK...`) and secret once. Store them in `.env` as `TWILIO_API_KEY` and `TWILIO_API_SECRET`.

   If Restricted is not available, create a **Standard** key in US1. Do not create a Main key.

2. **Account SID and Auth Token**  
   Copy the Account SID (`AC...`) into `.env` as `TWILIO_ACCOUNT_SID`.  
   Webhook signature checks still use the Auth Token. Put it only in local `.env` as `TWILIO_AUTH_TOKEN`.

3. **OpenAI API key**  
   Needed for the first live Conversation Relay call. Store it as `OPENAI_API_KEY`.

4. **ngrok account**  
   Twilio must reach this server over public HTTPS.

## Create after the promo code or a paid upgrade

5. Upgrade the Twilio account. Trial cannot run Conversation Relay.
6. Buy or claim a voice phone number.
7. Point that number’s voice webhook to `https://YOUR-PUBLIC-URL/twiml`.
8. Set a billing alert.

## What judges need later

A working inbound number, or a hosted outbound trigger. The YouTube demo must show a live call in the first 10–15 seconds.
