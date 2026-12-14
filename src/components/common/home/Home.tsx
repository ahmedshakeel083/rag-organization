import type { Metadata } from "next";
import { Show, SignInButton, SignUpButton, SignOutButton,  UserButton } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Suspense } from 'react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: "RAGBOT — Production-grade Retrieval-Augmented Generation",
  description:
    "Upload documents, retrieve with hybrid search, rerank, and stream cited answers — with observability, tenant isolation, and evals baked in.",
};

/* ---------- icons ---------- */

const ICONS = {
  upload:
    "M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 7.5 7.5 12M12 7.5V21",
  document:
    "M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z",
  cube:
    "m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9",
  search:
    "m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z",
  star:
    "M11.48 3.5a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z",
  arrows:
    "M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5",
  bolt: "m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z",
  shield:
    "M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z",
  link:
    "M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244",
  lock: "M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z",
  chart:
    "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z",
  clock: "M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
} as const;

type IconName = keyof typeof ICONS;

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

/* ---------- content ---------- */

const pipeline = [
  {
    n: "01",
    title: "Ingest",
    body: "Browsers upload via presigned URLs straight to object storage — file bytes never touch the API.",
  },
  {
    n: "02",
    title: "Parse",
    body: "Layout-aware extraction from PDF, DOCX, HTML and Markdown, with OCR fallback for scans.",
  },
  {
    n: "03",
    title: "Chunk",
    body: "Token-aware semantic splitting with overlap, heading context and metadata attached to each chunk.",
  },
  {
    n: "04",
    title: "Embed",
    body: "Batched embeddings written to Postgres + pgvector under a per-tenant namespace.",
  },
  {
    n: "05",
    title: "Retrieve",
    body: "Hybrid dense + BM25 candidates, filtered by metadata and access-control rules.",
  },
  {
    n: "06",
    title: "Rerank",
    body: "A cross-encoder rescores top-k candidates and drops low-signal chunks before generation.",
  },
  {
    n: "07",
    title: "Answer",
    body: "Streamed response with inline citations back to the exact chunk and page.",
  },
  {
    n: "08",
    title: "Observe",
    body: "Every request emits a trace with latency, token counts and groundedness scores.",
  },
];

type Feature = { icon: IconName; title: string; description: string };

const groups: { title: string; blurb: string; features: Feature[] }[] = [
  {
    title: "Ingestion & storage",
    blurb: "Files land in object storage, never on your API.",
    features: [
      {
        icon: "upload",
        title: "Direct-to-storage uploads",
        description:
          "Presigned S3/R2 URLs let browsers push large files straight to storage — no 4.5 MB serverless payload ceiling.",
      },
      {
        icon: "document",
        title: "Multi-format parsing",
        description:
          "PDF, DOCX, HTML, Markdown and CSV with layout-aware text extraction and OCR fallback.",
      },
      {
        icon: "arrows",
        title: "Dedup & versioning",
        description:
          "Content hashing skips re-ingesting identical files; new versions replace old chunks cleanly.",
      },
      {
        icon: "clock",
        title: "Async ingestion queue",
        description:
          "Parsing and embedding run as background jobs, so uploads return instantly and retries are safe.",
      },
    ],
  },
  {
    title: "Retrieval & ranking",
    blurb: "Find the right chunks, not just similar ones.",
    features: [
      {
        icon: "search",
        title: "Hybrid search",
        description:
          "Dense vector similarity blended with BM25 sparse retrieval — strong on paraphrases and exact terms alike.",
      },
      {
        icon: "star",
        title: "Cross-encoder reranking",
        description:
          "A reranker rescores top-k candidates so the generation model sees the most relevant chunks first.",
      },
      {
        icon: "arrows",
        title: "Query rewriting",
        description:
          "Multi-query expansion and history-aware rewriting turn vague questions into retrievable queries.",
      },
      {
        icon: "cube",
        title: "Metadata & ACL filters",
        description:
          "Filter by tenant, document, date or access level — enforced inside the retrieval query.",
      },
    ],
  },
  {
    title: "Generation & trust",
    blurb: "Answers that show their work.",
    features: [
      {
        icon: "bolt",
        title: "Streamed answers",
        description:
          "Token streaming over SSE, with retrieval completed before the first token is emitted.",
      },
      {
        icon: "link",
        title: "Inline citations",
        description:
          "Every claim links to the exact chunk and page it came from, so users can verify.",
      },
      {
        icon: "shield",
        title: "Groundedness scoring",
        description:
          "Entailment and hallucination checks flag unsupported statements before they reach the user.",
      },
      {
        icon: "cube",
        title: "Model routing",
        description:
          "Route by cost, latency or context length — swap LLM providers without touching the pipeline.",
      },
    ],
  },
  {
    title: "Operations & scale",
    blurb: "Built to run, not just to demo.",
    features: [
      {
        icon: "lock",
        title: "Tenant isolation",
        description:
          "Per-tenant namespaces and row-level security keep embeddings and documents separated.",
      },
      {
        icon: "chart",
        title: "Observability & traces",
        description:
          "A trace per request — retrieve, rerank, generate — with latency and token counts per span.",
      },
      {
        icon: "star",
        title: "Eval suite in CI",
        description:
          "Golden question sets score faithfulness, context relevance and answer accuracy on every change.",
      },
      {
        icon: "bolt",
        title: "Semantic cache & limits",
        description:
          "Embedding and answer caches cut cost; rate limits and input guards protect the API.",
      },
    ],
  },
];

/* ---------- page ---------- */

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* header */}
      {/* <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 text-sm font-bold text-zinc-950">
            R
          </span>
          <span className="text-sm font-semibold tracking-tight">RAGBOT</span>
        </div>
        <nav className="hidden items-center gap-6 text-sm text-zinc-400 sm:flex">
          <a href="#pipeline" className="hover:text-zinc-100">
            Pipeline
          </a>
          <a href="#features" className="hover:text-zinc-100">
            Features
          </a>
          <Link
            href="/chat"
            className="rounded-lg border border-zinc-700 px-3 py-1.5 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-900"
          >
            Open chat
          </Link>
          <Suspense fallback={<p>Loading...</p>}>
            <Show when='signed-out'>
              <SignInButton mode='modal'>
                <Button variant="ghost">Sign In</Button>
              </SignInButton>
              <SignUpButton mode='modal'>
                <Button variant="ghost">Sign Up</Button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <SignOutButton>
                <Button
                  variant="link"
                  className="rounded-lg border border-zinc-700 px-3 py-1.5 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-900 "  
                >Sign Out</Button>
              </SignOutButton>
              <UserButton />
            </Show>
          </Suspense>
        </nav>
      </header> */}

      {/* hero */}
      <section className="relative isolate overflow-hidden px-6 pb-16 pt-14 sm:pt-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-[-200px] h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="absolute left-[10%] top-[-80px] h-[300px] w-[380px] rounded-full bg-emerald-500/10 blur-3xl" />
        </div>

        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            Production-grade RAG pipeline
          </span>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">
            RAGBOT{" "}
            <span className="text-zinc-600">—</span> answers you can{" "}
            <span className="bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              trace back to the source
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-zinc-400">
            Upload documents, retrieve with hybrid search, rerank, and stream
            cited answers — with the observability and guardrails a real
            deployment needs.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/chat"
              className="rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-medium text-zinc-950 hover:bg-cyan-300"
            >
              Open the chat
            </Link>
            <a
              href="#pipeline"
              className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm font-medium text-zinc-200 hover:border-zinc-500 hover:bg-zinc-900"
            >
              See the architecture
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            {[
              "Direct-to-storage uploads",
              "Hybrid search",
              "Cross-encoder reranking",
              "Streaming",
              "Inline citations",
              "Evals in CI",
            ].map((label) => (
              <span
                key={label}
                className="rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-xs text-zinc-400"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* pipeline */}
      <section
        id="pipeline"
        className="border-y border-zinc-800/80 bg-zinc-900/40 px-6 py-16"
      >
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              One pipeline, end to end
            </h2>
            <p className="mt-3 text-zinc-400">
              From upload to cited answer — eight stages, each observable and
              independently replaceable.
            </p>
          </div>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pipeline.map((step) => (
              <li
                key={step.n}
                className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5"
              >
                <span className="text-xs font-medium text-cyan-300">
                  {step.n}
                </span>
                <h3 className="mt-1 text-sm font-semibold text-zinc-100">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* feature groups */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Everything a production RAG system needs
          </h2>
          <p className="mt-3 text-zinc-400">
            Not a demo. Each stage is built to be observable, isolatable and
            replaceable — from the first upload to the final citation.
          </p>
        </div>

        <div className="mt-10 space-y-6">
          {groups.map((group) => (
            <div
              key={group.title}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-base font-semibold text-zinc-100">
                  {group.title}
                </h3>
                <p className="text-sm text-zinc-500">{group.blurb}</p>
              </div>

              <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                {group.features.map((feature) => (
                  <div key={feature.title} className="flex gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-800/60 text-cyan-300">
                      <Icon name={feature.icon} />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-zinc-100">
                        {feature.title}
                      </h4>
                      <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="relative isolate overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950 px-6 py-14 text-center sm:px-12">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute left-1/2 top-0 h-[240px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/15 blur-3xl" />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Ready to ground your answers?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-zinc-400">
            Drop in your documents and get cited, verifiable answers — with
            every retrieval step traced.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/chat"
              className="rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-medium text-zinc-950 hover:bg-cyan-300"
            >
              Open the chat
            </Link>
            <a
              href="#pipeline"
              className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm font-medium text-zinc-200 hover:border-zinc-500 hover:bg-zinc-900"
            >
              Review the pipeline
            </a>
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-zinc-800/80 px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-sm text-zinc-500 sm:flex-row">
          <span>RAGBOT — retrieval-augmented generation, production-ready.</span>
          <span>Next.js · pgvector · object storage</span>
        </div>
      </footer>
    </main>
  );
}