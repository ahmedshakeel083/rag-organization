import { Suspense } from "react";
import { NavigationContent } from "./NavigationContent";

export function Navigation() {
  return (
    <Suspense fallback={<div aria-hidden="true" className="h-[72px] bg-zinc-950" />}>
      <NavigationContent />
    </Suspense>
  );
}
