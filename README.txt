NEXORA — Student Hub v3 (accounts, demos, hybrid RAG + planned SQL)

RUN
1. Extract the ZIP.
2. Open the folder in VS Code.
3. Use Live Server to open index.html (or deploy the folder to any static host).
   Accounts use the Web Crypto API, which needs https:// or localhost (Live Server is fine).

WHAT'S NEW IN v3
- Landing page and About page for visitors (shown when signed out).
- Accounts: sign up / log in, change name and password, export / import JSON, delete account.
  Each account has its own workspace. Passwords are salted + hashed (PBKDF2-SHA256, 150k rounds).
- Demo accounts (no password): Amara (Biology), Kai (Computer Science), Lina (Law).
  Their dates are generated relative to today. Reset them any time from Account.
- Existing data from v1/v2 (localStorage key nexora_data_v1) is imported into the first account you create.
- Tasks now have a subject; notes have tags; goals have deadlines; planner can browse weeks;
  notes can be deleted; overdue tasks are flagged.

IMPORTANT: HOW ACCOUNTS WORK
There is no NEXORA server. Accounts and workspaces live in this browser's localStorage, so they
do not sync between devices and are not a substitute for real server-side security. Use
Account → Export to back up or move your data. The storage layer (loadData / save) is isolated
so a real backend can replace it later.

AI SEARCH
Connect:
1. Open AI Search. Paste your Ollama-compatible server base URL (the link only, no /api/chat).
2. Press Connect. Pick the chat model (and optionally an embedding model) from the dropdowns.
   The choice is remembered. The app needs /api/tags and /api/chat (and /api/embed for vectors).
3. Ask a question. Click citations (S1, S2, SQL) or retrieved cards to open the source.
No server? Local mode still retrieves passages and runs SQL, and shows the results directly.

Retrieval (RAG)
- Notes are split into paragraph-aware passages; tasks and goals are single passages.
- BM25 ranking with title/tag/subject boosting, light stemming, synonyms, typo tolerance,
  prefix matching and a phrase bonus.
- If an embedding model is selected (e.g. nomic-embed-text), vector similarity is fused with
  BM25 using reciprocal-rank fusion. Vectors are cached in memory per session.
- Max two passages per source, highlighted matches, relevance bars.

SQL
- A fresh in-memory SQLite database (sql.js) is built for every search with tables
  tasks / notes / goals and views open_tasks, overdue_tasks, due_today, due_this_week, active_goals.
- Planner order: built-in rules for common questions (instant, no model) → your model for harder
  ones (schema + examples + today's date; up to 2 automatic repairs if the query is rejected or
  SQLite errors) → keyword scan fallback.
- Safety: SELECT/WITH only, one statement, no comments, no system tables, only known tables, row
  limit added automatically, PRAGMA query_only enabled. String literals are ignored when checking
  keywords, so searching for the word "update" works.
- The SQL panel is editable: run your own read-only queries.

Answer
- Passages + SQL results + today's date go to your model, which streams a cited answer.
- Qwen3 "thinking" output is hidden automatically.

TROUBLESHOOTING
- "Could not reach the AI server": set OLLAMA_ORIGINS=* on the server and restart it. If this page
  is served over https, the server link must also be https (e.g. a tunnel).
- Model not found (HTTP 404): pull the model on the server or choose another in the dropdown.
- Offline: sql.js is cached by the service worker after the first online visit.
