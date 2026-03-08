# 911 AI Dispatch System

An advanced, AI-powered emergency dispatch dashboard designed to modernize 911 call centers. This application provides real-time call monitoring, AI-driven triage, and intelligent routing to manage high call volumes effectively and ensure critical emergencies receive immediate human attention.

## Features

### 1. Live Call Monitoring & Transcription
- **Real-Time Audio Processing:** Simulates live incoming 911 calls with real-time audio playback and waveform visualization.
- **Live Transcription:** Automatically transcribes caller audio into text as the call progresses.
- **AI Triage & Sentiment Analysis:** Instantly analyzes the caller's intent, urgency, and emotional state (e.g., Panic, Calm, Urgent) to prioritize responses.

### 2. Smart Switch & Routing
- **Intelligent Call Routing:** Automatically routes calls based on their assessed urgency.
- **Surge Protection:** During high call volumes, non-emergency calls are diverted to an AI agent or a 311 service, freeing up human operators for true emergencies.
- **Baseline vs. Smart Switch Comparison:** Visualizes the traditional 911 flow (100% load on human operators) against the Smart Switch flow, demonstrating the efficiency and load reduction provided by AI diversion.

### 3. Call History & Analytics
- **Comprehensive Call Log:** Maintains a history of all processed calls, including transcripts, AI summaries, and triage outcomes.
- **Performance Metrics:** Tracks key statistics such as total calls processed, diversion rates (Standard and Crisis), and average response times.
- **Detailed Call View:** Allows operators to review past calls, listen to audio recordings, and read detailed AI-generated summaries and action plans.

### 4. Live Incident Map
- **Geospatial Tracking:** Visualizes the location of incoming calls on an interactive map.
- **Incident Clustering:** Groups nearby incidents to help operators identify potential large-scale emergencies or localized events.

## Technology Stack

- **Frontend Framework:** React 18 with TypeScript
- **Styling:** Tailwind CSS for a modern, responsive, and dark-themed UI
- **Icons:** Lucide React for crisp, consistent iconography
- **Build Tool:** Vite for fast, optimized development and production builds

## Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:3000` (or the port specified by Vite).

## Usage

- **Dashboard Tab:** View live incoming calls, real-time transcriptions, and the live incident map.
- **Smart Switch Tab:** Monitor the routing of calls between human operators and AI agents. Compare the current AI-assisted flow with the projected baseline system.
- **History Tab:** Review past calls, read summaries, and analyze historical data.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.
