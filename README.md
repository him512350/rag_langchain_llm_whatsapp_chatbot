# Quick Price - HK Supermarket Price Watch AI Assistant

An intelligent, WhatsApp-based chatbot ("PriceGor") built with NestJS that helps users find and compare supermarket prices in Hong Kong. This project demonstrates a complete end-to-end integration of **RAG (Retrieval-Augmented Generation)**, **LangChain**, **Large Language Models (LLM)**, **Agentic AI concepts**, and the **WhatsApp Cloud API**.

<img src="./assets/demo.png" alt="WhatsApp Chatbot Demo" width="350"/>


## 🌟 Core Technologies

- **Framework**: Node.js / NestJS
- **Database**: MongoDB (with Vector Search)
- **AI & LLM**: ChatGPT (`gpt-5.4` for chatting, `text-embedding-3-large` for embeddings)
- **AI Orchestration**: LangChain (`@langchain/openai`, `@langchain/core`)
- **Messaging**: Meta WhatsApp Graph API

---

## 🏗️ System Architecture & Algorithm Flow

The system operates as an **AI Agent pipeline**. Here is the step-by-step technical algorithm when a user interacts with the bot:

1. **Data Ingestion (Daily Cron)**:
   Every day at 9:00 AM, the `ScraperService` runs a cron job to automatically fetch the latest supermarket price JSON data from the HK Government's (`consumer.org.hk`) public open data API. This fresh data is upserted into MongoDB, acting as the foundation for the Price Watch system.

2. **Message Reception (WhatsApp API)**: 
   A user sends a message via WhatsApp (e.g., "how much is Coca Cola?"). Meta's servers trigger a webhook POST request to the `/whatsapp/webhook` endpoint.
   
3. **Intent & Vectorization (Agentic Input Process)**: 
   The application intercepts the text. The `AiService` uses LangChain's *OpenAIEmbeddings* to convert the user's natural language string into a high-dimensional mathematical vector representing its semantic meaning.

4. **Retrieval (RAG - Phase 1)**: 
   The `PricesService` queries the MongoDB database. Instead of a basic keyword search, it performs a `$vectorSearch` comparing the user's input vector against the pre-calculated `embedding` field of all daily-scraped supermarket items. It retrieves the top 10 most contextually relevant products.
   *(Fallback: If vector search fails, it degrades gracefully to a traditional Regex text search).*

5. **Context Construction (RAG - Phase 2)**: 
   The retrieved product data (JSON objects containing brands, prices, and categories) is converted into a raw string to serve as "Background Context".

6. **Generation & Agent Persona (LLM via LangChain)**: 
   The AI acts as an Agent configured with a specific persona ("PriceGor, a smart HK Supermarket expert"). Using `ChatPromptTemplate`, the dynamic Context and the User's Original Question are injected into the prompt. The `ChatOpenAI` LLM evaluates the context, applies logic (e.g., comparing prices, identifying exact vs. similar matches), and generates a human-readable response in Traditional Chinese.

7. **Delivery**: 
   The generated text is passed to the `WhatsappService`, which uses the Meta Graph API to send the final reply back to the user's WhatsApp.

---

## 📁 Directory Structure

```text
src/
├── app.module.ts              # Main application entry and module aggregator
├── main.ts                    # Bootstrap file
├── modules/                   # Core Business Logic
│   ├── ai/                    # LangChain, Embeddings, and LLM Agent interactions
│   ├── prices/                # MongoDB queries, Vector Search aggregations
│   ├── scraper/               # Daily Cron Job to fetch data from consumer.org.hk
│   └── whatsapp/              # Webhook controller and Meta Graph API service
└── scripts/                   # Utility scripts for database maintenance
    ├── migrate-embeddings.ts  # Bulk-embeds existing DB text via LLM
    └── test-search.ts         # CLI tool to test Semantic Vector Search logic
```

---

## 🚀 Setup & Usage Instructions

### 1. Prerequisites
- Node.js (v18+)
- MongoDB Atlas cluster (with Vector Search enabled)
- A Meta Developer Account (for WhatsApp API credentials)
- An LLM API key (e.g., ChatGPT)

### 2. Environment Variables (`.env`)
Create a `.env` file in the root directory:
```env
# Database
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/?appName=quick-price

# AI / LLM configuration
LLM_KEY=your_chatgpt_api_key
LLM_URL=your_chatgpt_base_url

# WhatsApp API configuration
WHATSAPP_TOKEN=your_permanent_access_token
WHATSAPP_PHONE_ID=your_phone_id
WHATSAPP_VERIFY_TOKEN=self_defined_name_for_webhook_verification
```

### 3. Installation
```bash
npm install
```

### 4. Running the Application
```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

---

## 🛠️ Utility Scripts

The project includes CLI scripts to manage the AI embeddings without running the full web server. Run these using `ts-node`:

### 1. Migrate Embeddings
`npx ts-node src/scripts/migrate-embeddings.ts` **Purpose**: Scrapes the database for items that do not have an `embedding` array. It calls the `AiService` to generate vectors for their names and saves the vectors back to MongoDB. This is crucial for initializing the RAG Vector Search after the daily scraper runs.

### 2. Test Search
`npx ts-node src/scripts/test-search.ts`
**Purpose**: A debugging tool to verify the RAG Retrieval pipeline. It executes semantic searches on predefined query strings (like "soda") directly against the MongoDB vector index and prints the AI similarity scores to the console. Use this to tune your embedding models without needing to send WhatsApp messages.
