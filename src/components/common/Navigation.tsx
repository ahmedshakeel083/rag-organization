
import { Show, SignInButton, SignUpButton, SignOutButton,  UserButton } from '@clerk/nextjs'
import { Button } from '../ui/button'
import { Suspense } from 'react'
import Link from 'next/link'

export function Navigation(){
  return (
    // <nav className='px-[200px] border-b border-[var(--foreground)]/10'>
    //   <div className='flex container h-16 items-center justify-between px-4 mx-auto'>
    //     <Link
    //       className='text-xl font-semibold'
    //       href="/chat"
    //     >
    //       RAGBOT
    //     </Link>
    //     <div className='flex gap-2'>
    //       <Suspense fallback={<p>Loading...</p>}>
    //         <Show when='signed-out'>
    //           <SignInButton mode='modal'>
    //             <Button variant="ghost">Sign In</Button>
    //           </SignInButton>
    //           <SignUpButton mode='modal'>
    //             <Button variant="ghost">Sign Up</Button>
    //           </SignUpButton>
    //         </Show>
    //         <Show when="signed-in">
    //           <SignOutButton>
    //             <Button variant="outline">Sign Out</Button>
    //           </SignOutButton>
    //           <UserButton />
    //         </Show>
    //       </Suspense>
    //     </div>
    //   </div>
    // </nav>
    <div className='bg-zinc-950 text-zinc-100'>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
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
      </header>
    </div>
  )
}