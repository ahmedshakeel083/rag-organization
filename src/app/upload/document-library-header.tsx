"use client";

export function DocumentLibraryHeader() {
  return (
    <div>
      <h2 className="text-xl font-semibold">Document library</h2>
      <p className="text-sm text-muted-foreground">
        Showing up to 100 recent documents. Original PDFs are not retained;
        re-upload a failed PDF to retry it.
      </p>
    </div>
  );
}
