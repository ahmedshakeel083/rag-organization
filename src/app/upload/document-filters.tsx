"use client";

import type { DocumentStatusFilter } from "@/lib/ingestion/types";

type Props = {
  search: string;
  status: DocumentStatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: DocumentStatusFilter) => void;
};

export function DocumentFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: Props) {
  return (
    <div className="flex flex-wrap gap-3">
      <input
        aria-label="Filter by filename"
        className="rounded border px-3 py-2"
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Filter by filename"
        value={search}
      />
      <select
        aria-label="Filter by status"
        className="rounded border px-3 py-2"
        onChange={(event) => onStatusChange(event.target.value as DocumentStatusFilter)}
        value={status}
      >
        <option value="all">All statuses</option>
        <option value="processing">Processing</option>
        <option value="completed">Completed</option>
        <option value="failed">Failed</option>
      </select>
    </div>
  );
}
