# System Architecture & Planning Diagrams: HandoffLine

> Pending approval. Conversation Relay is the planned Twilio path. The live call is the product. The companion page is secondary.

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
    subgraph Caller["Caller / Judge"]
        Phone["Phone or Voice SDK"]
        Page["Companion page"]
    end

    subgraph Twilio["Twilio"]
        Number["Twilio number"]
        Relay["Conversation Relay STT TTS barge-in"]
    end

    subgraph App["HandoffLine server"]
        TwiML["POST /twiml"]
        WS["WebSocket /ws"]
        Agent["Handoff agent + tools"]
        Hold["Hold rule"]
        Fallback["Text simulator DEMO_SANDBOX"]
    end

    subgraph Ext["External"]
        LLM["Text LLM"]
        Store["Handoff store"]
    end

    Phone --> Number
    Number --> TwiML
    TwiML --> Relay
    Relay --> WS
    WS --> Agent
    Agent --> LLM
    Agent --> Hold
    Hold --> Store
    Agent -.-> Fallback
    Page -->|"live transcript + card"| Store
```

---

## 2. Golden Demo Sequence Diagram (90-Second Flow)

```mermaid
sequenceDiagram
    actor Judge as Judge
    participant Phone as Phone
    participant Relay as Conversation Relay
    participant Agent as Handoff agent
    participant Store as Handoff store
    participant Page as Companion page

    Judge->>Phone: Dial Twilio number
    Phone->>Relay: Inbound call
    Relay->>Agent: prompt text
    Judge->>Phone: Dictate visit, then interrupt to correct a field
    Agent->>Relay: Short read-back
    Judge->>Phone: Confirm, or report missed critical med
    Agent->>Store: Write confirmed or held card
    Store-->>Page: Live transcript and result card
    Judge->>Page: See confirmed or held handoff
```

---

## 3. Core State / Data Model

```mermaid
erDiagram
    CALL ||--o{ TURN : contains
    CALL ||--o| HANDOFF : produces
    HANDOFF {
        string id
        string clientAlias
        string visitChange
        string meds
        string risks
        string nextAction
        string status
        string holdReason
    }
    TURN {
        string speaker
        string text
    }
```

### Key Endpoints
| Method & Path | Input | Output |
|---|---|---|
| `GET /healthz` | — | `{"status":"ok"}` |
| `POST /twiml` | Twilio voice webhook | Conversation Relay TwiML |
| `WS /ws` | Relay events | Streamed agent text |
| `GET /api/state` | — | Seeded or latest handoff + transcript |
| `POST /api/simulate` | Text turns | Same tools as the live call |

### Real vs. Simulated Boundary
| Component | Live path | Fallback |
|---|---|---|
| Conversation Relay call | Real Twilio call after account upgrade | Text simulator with the same tools |
| LLM | Real provider key on the server | Recorded golden transcript |
| Hold rule | Real code, not a prompt bluff | Same rule in the simulator |
| Companion page | Live transcript and card | Seeded fictional card on first load |
| Store | Local JSON or SQLite | Same seeded records |
