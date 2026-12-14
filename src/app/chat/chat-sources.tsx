"use client";

import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/components/ai-elements/sources";
import type { ChatCitation } from "@/lib/chat/types";

export function ChatSources({ citations }: { citations: ChatCitation[] }) {
  if (!citations.length) return null;
  return (
    <Sources>
      <SourcesTrigger count={citations.length} />
      <SourcesContent>
        {citations.map((citation) => {
          const page = citation.pageNumber;
          const href = `/api/documents/${citation.batchId}/pdf${page ? `?page=${page}` : ""}`;
          return (
            <Source
              href={href}
              key={`${citation.batchId}-${page ?? "pdf"}`}
              title={citation.sourceName}
            >
              {citation.sourceName}{page ? ` · page ${page}` : ""}
            </Source>
          );
        })}
      </SourcesContent>
    </Sources>
  );
}
