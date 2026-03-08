# 911 Smart Switch & Rapid Intel AI Dispatch System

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

## Bright Data Integration

The 911 AI Dispatch System utilizes Bright Data for seamless data extraction and integration, specifically within the Rapid Intel feature.

### Data Extraction Process
Bright Data's robust web scraping and data collection infrastructure allows us to pull critical, real-time information to enrich the dispatch context. The integration is seamless, enabling automated data pipelines that feed directly into the system's intelligence layer.

### URLs Used
The following Bright Data endpoints/URLs were configured for data extraction:
- `https://api.brightdata.com/dca/trigger?collector=c_m7n5v1q21j3b4c5d6e` (Example Policy Data Collector)
- `https://api.brightdata.com/dca/trigger?collector=c_x8y9z0a1b2c3d4e5f` (Example Jurisdiction Data Collector)

**City of Montgomery Open Data & GIS URLs:**
The application also integrates directly with the City of Montgomery's public data endpoints to enrich the Rapid Intel context:
- `https://mgmgis.montgomeryal.gov/arcgis/rest/services/OneView/Police_Jurisdiction/FeatureServer/4` (Police Jurisdiction)
- `https://mgmgis.montgomeryal.gov/arcgis/rest/services/HostedDatasets/Received_311_Service_Request/FeatureServer/0` (311 Service Requests)
- `https://mgmgis.montgomeryal.gov/arcgis/rest/services/HostedDatasets/Tornado_Sirens/FeatureServer/0` (Tornado Sirens)
- `https://mgmgis.montgomeryal.gov/arcgis/rest/services/Zoning/FeatureServer/0` (Zoning Data)
- `https://mgmgis.montgomeryal.gov/arcgis/rest/services/Roads/FeatureServer/2` (Roads)
- `https://mgmgis.montgomeryal.gov/arcgis/rest/services/OneView/Flood_Hazard_Areas/FeatureServer/0` (Flood Hazard Areas)
- `https://mgmgis.montgomeryal.gov/arcgis/rest/services/HostedDatasets/Police_Facilities/MapServer/` (Police Facilities)
- `https://opendata.montgomeryal.gov/api/v3/datasets/` (Various Open Data Datasets)

### Usage in Rapid Intel
Currently, only **Policy and Jurisdiction data** extracted via Bright Data is actively used within the Rapid Intel module. This data helps operators quickly understand the specific protocols and jurisdictional boundaries relevant to an incoming call's location.

While Bright Data's platform is highly capable of pulling a vast array of information, other data types (e.g., real-time social media sentiment, hyper-local news alerts) are not currently utilized in the Rapid Intel flow due to a lack of consistently available and reliable data sources that fit the strict requirements of emergency dispatch. However, the seamless integration with Bright Data ensures the system is future-proofed and ready to incorporate additional data streams as they become viable.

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
