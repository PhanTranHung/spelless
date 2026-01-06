# Backend Services Documentation

Spelless backend is built with **NestJS**, a progressive Node.js framework. It consists of two main services: **Dictionary Service** and **Learning Service**.

## 📖 Dictionary Service (Port 3001)

The Dictionary Service is the core engine of Spelless, responsible for transcript processing, AI analysis, and vector-based word lookup.

### Key Features:
- **YouTube Processing**: Fetches transcripts, segments them into sentences, and uses Gemini AI for contextual analysis.
- **Contextual Meaning API**: Provides accurate translations and word meanings based on the specific sentence context.
- **Vector Search**: Uses `pgvector` to find semantically similar sentence contexts for better word lookup accuracy.
- **Static Fallback**: Integrates with standard dictionary data when no specific context is found.

### API Reference:
- **Scalar UI**: [http://localhost:3001/reference](http://localhost:3001/reference)
- **OpenAPI JSON**: [http://localhost:3001/openapi.json](http://localhost:3001/openapi.json)

---

## 🎓 Learning Service (Port 3002)

The Learning Service manages user-specific data and the learning experience.

### Key Features:
- **User Progress**: Tracks which videos the user has watched and words they have learned.
- **Events System**: Manages notifications and learning triggers.

---

## 🗄 Database Schema (PostgreSQL)

We use Prisma as an ORM to interact with the PostgreSQL database, which is augmented with the `pgvector` extension.

### `contextual_meanings` table
Stores the results of AI analysis and vector embeddings for sentence contexts.

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID (String) | Unique identifier |
| `word` | String | The specific word or phrase |
| `lemma` | String | Root form of the word |
| `pos` | String | Part of speech |
| `meaning` | String | English meaning in context |
| `meaningVi` | String? | Vietnamese meaning in context |
| `sentence` | String | Full context sentence |
| `sentenceVi` | String? | Vietnamese translation of the sentence |
| `embedding` | Vector | 768-dimensional embedding from Gemini |
| `sourceVideoId` | String? | Originating YouTube Video ID |

### `dictionary_cache` table
Caches static dictionary definitions to minimize external API calls and improve performance.

---

## 🛠 Tech Stack
- **Framework**: NestJS (TypeScript)
- **ORM**: Prisma
- **Database**: PostgreSQL with `pgvector`
- **AI**: Google Generative AI (Gemini 1.5 Flash & Text Embedding 004)
- **Caching**: Redis
- **Documentation**: Swagger / Scalar
