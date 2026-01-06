# Spelless: AI-Powered English Learning Platform

Spelless is a modern language learning application that leverages AI (Google Gemini) and YouTube content to provide a contextual learning experience. Users can watch videos with smart subtitles, look up words in context, and get AI-generated translations and explanations.

## 🏗 System Architecture

```mermaid
graph TD
    Client["📱 Flutter Mobile App"]
    
    subgraph Backend ["Backend Services (Node.js/NestJS)"]
        Dict["📖 Dictionary Service (Port 3001)"]
        Learn["🎓 Learning Service (Port 3002)"]
    end
    
    subgraph Data ["Data Storage"]
        DB[("🐘 PostgreSQL + pgvector")]
        Redis[("🚀 Redis Cache")]
    end
    
    subgraph AI ["External AI Services"]
        Gemini["✨ Google Gemini API"]
    end
    
    Client -->|API Requests| Dict
    Client -->|API Requests| Learn
    
    Dict --> DB
    Dict --> Redis
    Dict --> Gemini
    
    Learn --> DB
```

## 🔄 Core Processing Flows

### 1. YouTube Data Ingestion & Analysis
This flow triggers when a new video is added for learning.

```mermaid
sequenceDiagram
    participant User as User/Admin
    participant DS as Dictionary Service
    participant YT as YouTube API
    participant G as Gemini AI
    participant DB as Postgres (pgvector)

    User->>DS: requestProcessVideo(videoId)
    DS->>YT: Fetch Transcript (EN)
    YT-->>DS: Transcript Chunks
    DS->>DS: Segment into sentences
    loop For each sentence
        DS->>G: Analyze & Translate (Contextual)
        G-->>DS: Translation (VI) + Word Analysis
        DS->>G: Generate Embedding (text-embedding-004)
        G-->>DS: Vector Embedding
        DS->>DB: Store Contextual Meaning + Vector
    end
    DS-->>User: Process Complete
```

### 2. Contextual Word Lookup
Fast, AI-enhanced lookup during playback.

```mermaid
graph TD
    A[User clicks word in context] --> B{Exact Match?}
    B -- Yes --> C[Return Stored Translation]
    B -- No --> D[Generate Search Embedding]
    D --> E{Vector Similarity > 0.8?}
    E -- Yes --> F[Return Similar Context Meaning]
    E -- No --> G[Fallback: Static Oxford Dictionary]
    F --> H[Merge with Static Info]
    G --> I[Return Static Meaning]
    C --> J[Display to User]
    H --> J
    I --> J
```

## 🚀 Getting Started

### Prerequisites
- Docker & Docker Compose
- Google Gemini API Key

### Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/hungphan/Spelless.git
   cd Spelless
   ```
2. Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
3. Start the services:
   ```bash
   docker-compose up -d
   ```

## 📂 Project Structure
- [/application](file:///Users/hungphan/Proramming/Spelless/application): Flutter mobile application.
- [/services/dictionary](file:///Users/hungphan/Proramming/Spelless/services/dictionary): Service for word analysis, translations, and embeddings.
- [/services/learning](file:///Users/hungphan/Proramming/Spelless/services/learning): Service for managing user learning progress.
- [/docs](file:///Users/hungphan/Proramming/Spelless/docs): Detailed documentation components.

## 📖 Documentation
- [Backend Deep Dive](file:///Users/hungphan/Proramming/Spelless/docs/BACKEND.md)
- [Mobile App Overview](file:///Users/hungphan/Proramming/Spelless/docs/MOBILE.md)
- [Hướng dẫn sử dụng (User Manual)](file:///Users/hungphan/Proramming/Spelless/docs/USER_MANUAL.md)
