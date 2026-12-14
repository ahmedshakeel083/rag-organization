"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteDocumentBatch, listDocumentBatches } from "./actions";
import { DocumentFilters } from "./document-filters";
import { DocumentLibraryHeader } from "./document-library-header";
import { DocumentList } from "./document-list";
import type {
  DocumentStatusFilter,
  ManagedDocument,
} from "@/lib/ingestion/types";

type Props = { refreshKey: number; onRetry: () => void };

export function DocumentLibrary({ refreshKey, onRetry }: Props) {
  const [documents, setDocuments] = useState<ManagedDocument[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<DocumentStatusFilter>("all");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setDocuments(await listDocumentBatches({ search, status }));
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load documents");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    let active = true;
    listDocumentBatches({ search, status })
      .then((items) => {
        if (active) {
          setDocuments(items);
          setError(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error ? reason.message : "Could not load documents"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey, search, status]);

  async function removeDocument(document: ManagedDocument) {
    if (!window.confirm(`Delete "${document.sourceName}" and all its chunks?`)) return;
    setLoading(true);
    try {
      const result = await deleteDocumentBatch(document.id);
      if (!result.success) throw new Error(result.error ?? "Could not delete document");
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete document");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-4 rounded-lg border bg-white p-6">
      <DocumentLibraryHeader />
      <DocumentFilters
        search={search}
        status={status}
        onSearchChange={(value) => {
          setLoading(true);
          setSearch(value);
        }}
        onStatusChange={(value) => {
          setLoading(true);
          setStatus(value);
        }}
      />
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {loading ? (
        <p>Loading documents…</p>
      ) : documents.length === 0 ? (
        <p className="text-sm text-muted-foreground">No documents found.</p>
      ) : (
        <DocumentList
          documents={documents}
          onDelete={(document) => void removeDocument(document)}
          onRetry={onRetry}
        />
      )}
    </section>
  );
}
