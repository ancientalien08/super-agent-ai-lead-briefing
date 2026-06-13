# AI Lead Briefing: 30-Second Audio Summary

## Objective

Give an agent enough context to make the next lead call within 30 seconds: who the customer is, what has happened so far, what is blocking conversion, and what the agent should talk about next.

## Lead Detail UX

The experience should match the existing ANAROCK leads module pattern:

- Purple workspace navigation with Leads active.
- White filter band with status filters, search, and mandate chips.
- Grey leads workspace with owner pills, status tabs, and row-based lead cards.
- Lead rows open a right-side lead detail drawer with the orange lead header, contact metadata, tabs, and lead history.
- The **AI Lead Briefing** card appears inside the drawer, above recent activity, so it is available before the agent reviews the timeline.

Core actions:

- **Play Summary**: plays a 20-30 second sales briefing.
- **Pause**: pauses the audio briefing and keeps progress at the current point.
- **Read Text**: expands the structured written summary.
- **Regenerate**: refreshes the briefing from the latest lead, conversation, note, and inventory data.

Default visible metadata:

- Last updated timestamp.
- Briefing status: ready, updating, failed, or stale.
- Estimated audio duration.
- Conversion probability.
- Voice provider: ElevenLabs when generated audio is available, otherwise browser preview fallback.

## Section 2: Lead DNA

Show quick cards inside the AI briefing drawer so an agent can understand the buyer profile at a glance.

Required cards:

- Motivation: Family Upgrade.
- Budget Confidence: High.
- Buying Timeline: 30 Days.
- Decision Stage: Negotiation.
- Key Decision Maker: Lead + Spouse.
- Conversion Score: 78%.

## Data Aggregation

The briefing job should aggregate:

- Conversations: Genie AI calls, agent calls, CC calls, WhatsApp chats, Genie chat conversations.
- Lead activity: source, campaign, property viewed, site visits, meetings, follow-ups.
- Notes: CRM notes, agent notes, CC notes, disposition notes.
- Inventory: viewed units, shortlisted units, current availability.

Recommended normalized input shape:

```json
{
  "lead": {
    "id": "lead_123",
    "customerName": "Sandip Tarate",
    "assignedAgentName": "Atuluri",
    "source": "Google Search",
    "campaignSource": "Luxury 4 BHK launch",
    "propertyViewed": "Pardha Greenscape",
    "requirement": "4 BHK",
    "leadDna": {
      "motivation": "Family Upgrade",
      "budgetConfidence": "High",
      "buyingTimeline": "30 Days",
      "decisionStage": "Negotiation",
      "keyDecisionMaker": "Lead + Spouse"
    }
  },
  "events": [
    {
      "type": "site_visit",
      "source": "crm_activity",
      "occurredAt": "2026-06-10T14:00:00+05:30",
      "summary": "Second site visit completed with family."
    }
  ],
  "conversations": [
    {
      "type": "agent_call",
      "occurredAt": "2026-06-09T18:30:00+05:30",
      "transcript": "Customer asked about east-facing higher-floor inventory."
    }
  ],
  "notes": [
    {
      "source": "agent",
      "body": "Customer is close, avoid introducing too many new options."
    }
  ],
  "inventory": [
    {
      "unitId": "B-2604",
      "floor": 26,
      "facing": "west",
      "view": "lake and clubhouse",
      "status": "available",
      "matchReason": "Higher floor, premium view"
    }
  ]
}
```

## Hidden AI Processing

Calculate three signal groups before generation.

**Interest signals**

- Site visit count.
- Call engagement.
- Response rate.
- Follow-up participation.

**Objection signals**

- Repeated questions.
- Negative sentiment.
- Delayed decisions.
- Preference conflicts against available inventory.

**Purchase signals**

- Family discussion mentions.
- Budget discussion.
- Unit-specific discussion.
- Shortlist or booking-window language.

These signals should be stored with the briefing for auditability, but the agent-facing card should show only compact outcomes unless the CRM has an internal debug view.

### Conversion Score Formula

For this prototype, the score is calculated as:

```text
Conversion Score =
  0.42 * Interest Score
+ 0.48 * Purchase Score
+ 10 baseline lift
- 0.45 * Objection Risk
```

Clamp the final result to `0-98`.

**Interest Score**

```text
0.32 * response rate
+ 0.32 * call engagement
+ 0.22 * follow-up participation
+ site visit lift
```

Site visit lift is `8 points per completed visit`, capped at `24`.

**Purchase Score**

Weighted from:

- Budget confidence: High `90`, Medium `60`, Low `30`.
- Buying timeline: 30 Days `90`, 45 Days `72`, 60 Days `58`, Unknown `24`.
- Decision stage: Negotiation `92`, Shortlisting `74`, Discovery `45`, Fresh `30`.
- Purchase signals: `50 + 10 per signal`, capped at `90`.
- Decision-maker involvement: family/spouse/parent present `86`, lead alone `62`.

**Objection Risk**

- `12 points` per active objection, capped at `40`.
- Add `10` for low budget confidence.
- Add `14` for unknown buying timeline.
- Add `10` if calls are not connected or call info is missing.
- Add `5` when there is no site visit and the lead is not already interested/booked.

Sandip example:

```text
Interest Score: 87
Purchase Score: 89
Objection Risk: 24
Final Score: 78
```

## AI Output Contract

```json
{
  "customerSnapshot": "Sandip is an active buyer interested in a 4 BHK at Pardha Greenscape...",
  "buyingIntent": "Buying intent is high...",
  "mainObjections": ["east-facing preference", "higher-floor availability"],
  "conversionOpportunity": "A higher-floor west-facing unit matching most preferences is currently available...",
  "recommendedAction": "Focus the discussion on inventory scarcity and premium views...",
  "audioScript": "Hi Atuluri, here is your lead briefing...",
  "estimatedAudioSeconds": 26,
  "conversionProbability": 78,
  "signals": {
    "interestScore": 87,
    "purchaseScore": 89,
    "objectionRisk": 24
  },
  "sourceEventIds": ["evt_1", "call_4", "note_2", "unit_B_2604"],
  "generatedAt": "2026-06-11T18:55:00+05:30"
}
```

## Generation Rules

- Keep the audio script between 20 and 30 seconds.
- Prefer the latest high-signal events over older generic activity.
- Do not invent inventory, prices, site visits, or meetings.
- Mention only one best next action.
- Frame inventory gaps as conversion strategy, not as a defect.
- Include uncertainty when data is missing or contradictory.
- Preserve customer privacy and avoid unnecessary personal details in the audio.

## ElevenLabs Voice Integration

Do not call ElevenLabs directly from the browser. Keep the API key on the server and expose a CRM-owned endpoint to the client.

Recommended endpoint:

```http
POST /api/lead-briefing-audio
Content-Type: application/json

{
  "leadId": "10774247",
  "customerName": "Sandip Kacharu Tarate",
  "text": "Hi Atuluri, here is your lead briefing..."
}
```

Server behavior:

- Read `ELEVENLABS_API_KEY` from the server runtime.
- Read `ELEVENLABS_VOICE_ID` from runtime config, with a safe default for demos.
- Read `ELEVENLABS_VOICE_LABEL` from runtime config so the UI can show labels such as `Indian female voice` without exposing the voice id.
- Call ElevenLabs `POST /v1/text-to-speech/:voice_id`.
- Route data-residency keys to their matching ElevenLabs API host. For India residency keys, use `https://api.in.residency.elevenlabs.io/v1`; otherwise use `https://api.elevenlabs.io/v1`.
- Allow `ELEVENLABS_API_BASE_URL` as a server-side override for any future residency host changes.
- Use `output_format=mp3_44100_128` for browser playback.
- Return `audio/mpeg` to the frontend.
- Return structured JSON errors so the card can fall back to browser preview.
- Cache successful audio by `leadId`, briefing text hash, voice id, and generated timestamp if the same briefing may be replayed.
- Never store or return the ElevenLabs API key to the client.

Voice selection:

- Prefer a female Indian English/Hinglish voice from the ElevenLabs Voice Library for this sales briefing.
- Prototype selected voice id: `gHu9GtaHOXcSqFTK06ux`.
- Prototype voice label: `Indian female voice`.
- The current text-to-speech key can generate audio, but it does not have `voices_read`; therefore it cannot search/list voices through the API.
- To switch the prototype, select the voice in ElevenLabs, copy its voice id, and start the server with `ELEVENLABS_VOICE_ID` and `ELEVENLABS_VOICE_LABEL="Indian female voice"`.
- If automatic voice search is needed, create or update the ElevenLabs key with `voices_read` permission in addition to text-to-speech permissions.

Prototype support:

- `ai-lead-briefing-prototype.html` first requests `/api/lead-briefing-audio`.
- `ai-lead-briefing-prototype.html` reads `/api/voice-config` so the badge can show the configured voice label.
- `elevenlabs-tts-proxy.mjs` is a local demo proxy that serves the prototype and generates audio through ElevenLabs when `ELEVENLABS_API_KEY` is present.
- If the proxy or key is unavailable, the prototype uses the existing browser preview fallback and keeps Play, Pause, Resume, and Regenerate usable.

## Service Flow

1. Agent opens a lead.
2. CRM checks for a non-stale briefing generated after the latest source event.
3. If present, show cached briefing immediately.
4. If stale or missing, show a loading state and enqueue generation.
5. Aggregator normalizes conversations, notes, activity, and inventory.
6. Signal processor calculates interest, objection, and purchase signals.
7. Model generates structured summary and audio script.
8. Server-side text-to-speech service generates ElevenLabs audio or the client uses approved fallback playback.
9. Store briefing, signal metadata, source references, and generated timestamp.
10. Card updates with Play, Read Text, and Regenerate actions.

## Acceptance Criteria

- A lead detail page shows the AI Lead Briefing card with last updated time.
- Play Summary starts the 20-30 second briefing audio.
- Pause stops playback without losing the current progress position.
- Read Text reveals the five required sections.
- Regenerate refreshes the briefing from the latest available lead data.
- The briefing includes customer snapshot, buying intent, main objections, conversion opportunity, and recommended action.
- Conversion probability is calculated and visible.
- The service records source references used for the output.
- Empty or low-data leads produce a cautious briefing instead of hallucinated facts.
- Failed generation shows a recoverable error state and does not block normal CRM use.
- Audio and text remain accessible by keyboard and screen reader.

## Prototype Notes

The included prototype uses deterministic sample data to model the expected CRM behavior. In production, replace the local summarizer with the model call, store generated artifacts server-side, and swap browser speech playback for the approved audio generation service if recorded audio files are required.
