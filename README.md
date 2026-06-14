# Super Agent AI

**Genie qualified the lead. Super Agent closes the deal.**

Hackathon prototype for AI-powered lead intelligence across three agent surfaces:

- Dashboard lead detail view
- CC Agent pre-call panel
- Sales app mobile view

The idea: before calling a lead, the agent gets a 30-second AI briefing, Lead DNA cards, conversion score, language selection, and a recommended talk track based on the full customer journey.

## Final Submission Assets

- PPT: `outputs/super-agent-ai-hackathon-final.pptx`
- Main dashboard prototype: `outputs/ai-lead-briefing-prototype.html`
- CC Agent prototype: `outputs/cc-agent-ai-briefing-panel.html`
- Sales app prototype: `outputs/sales-agent-ai-briefing-app.html`
- Dummy Excel data: `outputs/ai_lead_briefing_dummy_data.xlsx`
- Dummy SQLite DB: `outputs/ai_lead_briefing_dummy_data.sqlite`
- Implementation spec: `outputs/ai-lead-briefing-implementation-spec.md`

## Run The Demo

```bash
npm start
```

On macOS, you can also double-click `start-demo.command`.

Then open:

- Dashboard: `http://127.0.0.1:4173/ai-lead-briefing-prototype.html`
- CC Agent panel: `http://127.0.0.1:4173/cc-agent-ai-briefing-panel.html`
- Sales app: `http://127.0.0.1:4173/sales-agent-ai-briefing-app.html`

For audio, do not open the HTML with `file://`. Use the localhost URLs above so the Listen buttons can reach the ElevenLabs proxy.

## ElevenLabs Voice

The prototype reads `ELEVENLABS_API_KEY` from the server environment. Do not commit the real key.

```bash
cp .env.example .env
```

Add the key locally, then run the demo server. The default voice ID is configured for the preferred Indian female voice.

The demo defaults to this voice:

```bash
ELEVENLABS_VOICE_ID=gHu9GtaHOXcSqFTK06ux
ELEVENLABS_API_BASE_URL=https://api.in.residency.elevenlabs.io/v1
```

If audio is unavailable, confirm the local server is running and the key has `text_to_speech` access for the selected repository/demo environment.

## Prototype Highlights

- 30-second AI Lead Briefing inspired by Google AI Catch Up
- Play and pause audio controls
- Lead DNA cards: motivation, budget confidence, timeline, stage, decision maker, conversion score
- Language selection in sales app: English, Hindi, Marathi, Kannada, Telugu
- Dummy data across Genie calls, Genie chats, agent calls, site visits, notes, dispositions, and inventory interactions
- Conversion score explanation based on interest, objection, purchase, and inventory signals
