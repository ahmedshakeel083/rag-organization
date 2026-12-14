"use client";

import type { ManagedDocument } from "@/lib/ingestion/types";

type Props = {
  documents: ManagedDocument[];
  onDelete: (document: ManagedDocument) => void;
  onRetry: () => void;
};

export function DocumentList({ documents, onDelete, onRetry }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            <th className="p-2">File</th>
            <th className="p-2">Status</th>
            <th className="p-2">Chunks</th>
            <th className="p-2">Uploader</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((document) => (
            <tr key={document.id} className="border-t">
              <td className="p-2">
                <div>{document.sourceName}</div>
                <div className="text-xs text-muted-foreground">
                  {new Date(document.createdAt).toLocaleString()}
                  {document.pageCount ? ` · ${document.pageCount} pages` : ""}
                </div>
                {document.error && (
                  <div className="text-xs text-red-700">{document.error}</div>
                )}
              </td>
              <td className="p-2">{document.status}</td>
              <td className="p-2">{document.chunkCount}</td>
              <td className="p-2">{document.uploaderId}</td>
              <td className="p-2">
                <div className="flex gap-2">
                  {document.status === "failed" && (
                    <button className="underline" onClick={onRetry} type="button">
                      Retry
                    </button>
                  )}
                  <button
                    className="text-red-700 underline"
                    onClick={() => onDelete(document)}
                    type="button"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
