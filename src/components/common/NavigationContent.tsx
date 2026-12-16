"use client";

import {
  Show,
  SignInButton,
  SignUpButton,
  SignOutButton,
  UserButton,
} from "@clerk/nextjs";
import { Button } from "../ui/button";
import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavigationContent() {
  const pathname = usePathname();
  const isChatRoute = pathname === "/chat" || pathname.startsWith("/chat/");
  const isUploadRoute =
    pathname === "/upload" || pathname.startsWith("/upload");

  return (
    <div className="bg-zinc-950 text-zinc-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex justify-center items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 text-sm font-bold text-zinc-950">
              R
            </span>
            <span className="text-sm font-semibold tracking-tight">RAGBOT</span>
          </Link>
        </div>
        <nav className="hidden items-center gap-6 text-sm text-zinc-400 sm:flex">
          {!isChatRoute && !isUploadRoute && (
            <>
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
            </>
          )}
          {isUploadRoute && (
            <Link
              href="/chat"
              className="rounded-lg border border-zinc-700 px-3 py-1.5 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-900"
            >
              Open chat
            </Link>
          )}
          {isChatRoute && (
            <Link
              href="/upload"
              className="rounded-lg border border-zinc-700 px-3 py-1.5 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-900"
            >
              Upload
            </Link>
          )}
          <Suspense fallback={<p>Loading...</p>}>
            <Show when="signed-out">
              <SignInButton mode="modal">
                <Button
                  variant="ghost"
                  className="border border-zinc-700 hover:text-zinc-200 hover:cursor-pointer hover:bg-zinc-900"
                >
                  Sign In
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button
                  variant="ghost"
                  className="border border-zinc-700 hover:text-zinc-200 hover:cursor-pointer hover:bg-zinc-900"
                >
                  Sign Up
                </Button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <SignOutButton>
                <Button
                  variant="link"
                  className="rounded-lg border border-zinc-700 px-3 py-1.5 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-900 hover:no-underline hover:cursor-pointer"
                >
                  Sign Out
                </Button>
              </SignOutButton>
              <UserButton />
            </Show>
          </Suspense>
        </nav>
      </header>
    </div>
  );
}
