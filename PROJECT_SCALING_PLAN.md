# Project Review and Scaling Plan

## Project review

The current chat, upload, retrieval, database, authentication, and configuration flows were reviewed. This plan is for discussion and staged implementation; no application code was changed as part of the review.

### Findings

- **Build health:** `npm run lint` previously exited with 18 errors and 11 warnings; these have now been fixed and lint passes. The previously reported UI component type errors have also been fixed, and `npx tsc --noEmit` passes. There is no test script in `package.json`.
- **Ingestion needs stronger safeguards:** `src/app/upload/actions.ts` parses, chunks, embeds, and inserts a PDF in one server action. The action should validate and authorize the upload itself, and large or repeated uploads need a more resilient workflow.
- **Document metadata and management:** `document_batches` stores source name, uploader, content hash, file size, status, page/chunk counts, and the private Neon Object Storage key. This is a single-organization shared knowledge base, so tenant scoping is intentionally out of scope. The admin library supports filtering, deletion, and retry by re-upload; successful uploads retain their PDFs. Existing records need the storage-key migration and re-upload to have stored PDFs.
- **Retrieval needs measured tuning:** `src/lib/chunking.ts` splits text into small character-based chunks. `src/lib/search.ts` filters and sorts by a calculated similarity; retrieval quality should be benchmarked, and the query shape should be checked to ensure it benefits from the existing HNSW index.
- **Chat resilience and history:** The chat route already authenticates users and retrieves document context. The chat UI now supports owner-private conversation history and deletion, page-linked PDF sources, optional helpful/not-helpful feedback, and visible retry/error states. Apply the storage-key and chat migrations before using PDF links or persisted chat in the database.
- **Citation scope:** Citations open the private PDF at the cited page using a short-lived signed URL. Highlighting exact text is not included; it requires persisting PDF text-position anchors.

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

- Keep server-side conversation ownership checks on every list, load, delete, and feedback operation.
- Persist only validated user text and completed assistant answers; do not trust client-sent conversation history.
- Keep PDF citations private and link through an authenticated endpoint that issues short-lived signed URLs.
- Capture optional comments with each helpful/not-helpful rating.
- Add text highlighting later, after storing positional anchors during PDF parsing.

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
