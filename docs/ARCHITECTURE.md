# Architecture Diagram & System Design

The 911 AI Dispatch System is designed as a modern, real-time web application. It leverages a client-side architecture with simulated backend services to demonstrate the capabilities of an AI-augmented emergency response system.

## High-Level Architecture

```mermaid
graph TD
    subgraph Client [Frontend Application - React/Vite]
        UI[User Interface]
        State[State Management]
        Audio[Audio Processing Engine]
        Map[Geospatial Map Component]
    end

    subgraph AI_Services [AI & Processing Layer]
        Transcriber[Real-Time Speech-to-Text]
        NLP[NLP & Sentiment Analysis]
        Router[Smart Switch Routing Engine]
    end

    subgraph Data_Layer [Data & Storage]
        CallDB[(Call History Database)]
        Metrics[(System Metrics)]
    end

    subgraph External [External Inputs]
        Caller[Incoming 911 Calls]
    end

    Caller -->|Audio Stream| Audio
    Audio --> Transcriber
    Transcriber -->|Text Transcript| NLP
    NLP -->|Intent, Urgency, Sentiment| Router
    
    Router -->|Emergency| UI
    Router -->|Non-Emergency| AI_Agent[AI Virtual Agent]
    
    UI <--> State
    State <--> CallDB
    State <--> Metrics
    State --> Map
```

## Component Breakdown

### 1. Frontend Application (React 18 + TypeScript)
- **UI Components:** Built with Tailwind CSS for a responsive, accessible, and high-contrast dark mode interface suitable for low-light dispatch environments.
- **State Management:** React Hooks (useState, useEffect, useMemo) manage the real-time flow of incoming calls, active incidents, and historical data.
- **Audio Processing:** Simulates live audio streams, rendering waveforms and synchronizing playback with real-time transcription.
- **Geospatial Mapping:** Integrates mapping libraries to visualize incident locations and cluster nearby events.

### 2. AI & Processing Layer (Simulated)
- **Speech-to-Text (Transcriber):** Converts incoming audio streams into text in real-time, handling varying accents and background noise.
- **NLP & Sentiment Analysis:** Analyzes the transcribed text to extract key entities (Location, Incident Type), determine the caller's emotional state (Panic, Calm), and assess the overall urgency.
- **Smart Switch Routing:** The core decision engine. Based on the NLP analysis, it routes calls either to a human operator (Emergency) or an AI agent/311 service (Non-Emergency).

### 3. Data & Storage
- **Call History:** Stores detailed records of all processed calls, including audio recordings, transcripts, AI summaries, and routing decisions.
- **Metrics:** Aggregates system performance data, such as diversion rates, average response times, and operator load.

## Data Flow

1. **Call Initiation:** A simulated 911 call enters the system.
2. **Processing:** The audio is simultaneously played back and transcribed.
3. **Analysis:** The AI layer analyzes the transcript in real-time, updating the UI with sentiment, intent, and extracted entities.
4. **Routing:** The Smart Switch evaluates the urgency. If critical, it remains on the operator's dashboard. If non-critical, it is visually diverted to the AI agent flow.
5. **Resolution:** Once the call concludes, an AI summary and action plan are generated and saved to the Call History database.
