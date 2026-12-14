# Project Review and Scaling Plan

## Project review

The current chat, upload, retrieval, database, authentication, and configuration flows were reviewed. This plan is for discussion and staged implementation; no application code was changed as part of the review.

### Findings

- **Build health:** `npm run lint` previously exited with 18 errors and 11 warnings; these have now been fixed and lint passes. The previously reported UI component type errors have also been fixed, and `npx tsc --noEmit` passes. There is no test script in `package.json`.
- **Ingestion needs stronger safeguards:** `src/app/upload/actions.ts` parses, chunks, embeds, and inserts a PDF in one server action. The action should validate and authorize the upload itself, and large or repeated uploads need a more resilient workflow.
- **Document metadata and management:** `src/lib/db-schema.ts` now stores source name, uploader, content hash, file size, status, and page/chunk counts. This is a single-organization shared knowledge base, so tenant scoping is intentionally out of scope. The admin library supports filtering, deletion, and retry by re-upload; original PDFs are not retained. Chunks now carry page numbers for citations. Existing indexed rows will have no page number until they are re-ingested.
- **Retrieval needs measured tuning:** `src/lib/chunking.ts` splits text into small character-based chunks. `src/lib/search.ts` filters and sorts by a calculated similarity; retrieval quality should be benchmarked, and the query shape should be checked to ensure it benefits from the existing HNSW index.
- **Chat could be more resilient and useful:** `src/app/api/chat/route.ts` streams responses but does not persist conversations or provide citations/feedback. The chat UI should also handle failures clearly.
- **Current worktree:** Chat-page edits and deletions already exist under `src/app/chat/`. These were left untouched and should be treated as in-progress work.

## Recommended implementation plan

### 1. Stabilize the baseline

- Address current lint and TypeScript failures.
- Add focused tests for upload, search, and chat behavior.
- Establish repeatable checks for lint, type-checking, tests, and build.

### 2. Secure access at the data boundary

- Enforce admin authorization inside the upload server action, not only in route middleware.
- Validate chat requests and add rate/usage limits.
- If the app will serve multiple organizations, add organization scoping to documents and enforce it in every search.

### 3. Make document ingestion reliable

- Validate file size, type, and PDF contents on the server.
- Track each document's source, uploader, status, and content hash.
- Support duplicate detection, reprocessing, and deletion.
- Move long-running PDF parsing and embedding work into a background job as volume grows.

### 4. Improve retrieval quality and speed

- Build a small set of real questions with expected source documents to measure retrieval.
- Tune chunk size and overlap using those examples.
- Adjust the vector query to use the HNSW index effectively and tune result count/threshold against evaluation data.
- Add metadata filters and, if evaluation shows a need, hybrid keyword/vector search or reranking.

### 5. Improve the chat experience

- Return relevant source citations with answers.
- Add clear error, retry, and empty states.
- Persist conversations if employees need chat history.
- Collect optional feedback to identify poor answers and retrieval gaps.

### 6. Prepare for production operations

- Track latency, errors, embedding/model usage, and cost.
- Add structured logs and alerts for failed ingestion and chat requests.
- Document deployment, environment variables, migrations, backup, and recovery procedures.

### 7. Add features after reliability is in place

- Build an admin document library with upload status and reprocessing.
- Add document versioning and access controls.
- Consider analytics on unanswered questions and frequently used documents.

## Suggested starting point

Start with Phase 1 to create a reliable baseline. Then proceed through access controls and ingestion before optimizing retrieval or adding features.
