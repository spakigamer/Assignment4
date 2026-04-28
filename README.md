# Automated Micro-Influencer Discovery & Outreach System

A real-time, AI-powered system designed to discover Indian micro-influencers across YouTube and Instagram, evaluate their brand-fit contextually, and generate personalized collaboration pitches.

## 🚀 Key Features

- **Real-Time Discovery Engine**: Dynamically searches for Indian micro-influencers (5K–100K followers) based on brand-specific keywords.
- **Cross-Platform Intelligence**: Supports both YouTube and Instagram discovery, extracting real handles from video descriptions to ensure profile validity.
- **Content Context Analysis**: Uses Gemini AI to analyze video transcripts, captions, and bios to understand the *actual* context of content rather than just keywords.
- **Dynamic Brand-Fit Scoring**: Evaluates the alignment between creator content and brand offerings on a scale of 0-100.
- **Personalized Outreach**: Generates tailored email pitches (60-90 words) and Instagram DMs (15-30 words) using content-aware signals.
- **Aesthetic UI**: A premium Glassmorphism dashboard for managing discovery and outreach workflows.

## 🛠️ Technology Stack

- **Frontend**: React.js, Vite, Vanilla CSS (Custom Design System), Lucide Icons.
- **Backend**: Node.js, Express.
- **AI Core**: Google Gemini 2.5 Flash (Discovery, Enrichment, & Personalization).
- **Discovery Tools**: `yt-search` (YouTube), Cross-platform link extraction.

## 📦 Project Structure

```text
├── backend/                # Express server & AI logic
├── frontend/               # React + Vite application
├── Architecture_and_Workflow.md  # Detailed pipeline documentation
└── deliverables_samples.pdf      # Sample JSON outputs & outreach examples
```

## ⚙️ Setup & Installation

### 1. Prerequisites
- Node.js (v18+)
- Google Gemini API Key

### 2. Backend Setup
1. Navigate to the backend folder: `cd backend`
2. Install dependencies: `npm install`
3. Create a `.env` file and add your API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=5000
   ```
4. Start the server: `npm run dev`

### 3. Frontend Setup
1. Navigate to the frontend folder: `cd ../frontend`
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev`
4. Open your browser at `http://localhost:5173`

## 📄 Documentation

For a deep dive into the system architecture, filtering logic, and automation strategies, please refer to:
- [Architecture & Workflow Document](./Architecture_and_Workflow.md)
- [Sample Deliverables (PDF)](./deliverables_samples.pdf)

## ⚖️ Technical Constraints Met
- **Real-time operation**: No hardcoded creator lists used.
- **Zero-cost tools**: Relies on open discovery tools and the Gemini free tier.
- **Dynamic Discovery**: Supports runtime keyword input for any industry (Beauty, Finance, EdTech, etc.).
- **Content-Aware**: Classification is based on content signals, not just bio tags.
