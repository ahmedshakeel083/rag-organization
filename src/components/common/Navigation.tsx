
import { Show, SignInButton, SignUpButton, SignOutButton,  UserButton } from '@clerk/nextjs'
import { Button } from '../ui/button'
import { Suspense } from 'react'

export function Navigation(){
  return (
    <nav className='px-[200px] border-b border-[var(--foreground)]/10'>
      <div className='flex container h-16 items-center justify-between px-4 mx-auto'>
        <div className='text-xl font-semibold'>RAG CHATBOT</div>
        <div className='flex gap-2'>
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
                <Button variant="outline">Sign Out</Button>
              </SignOutButton>
              <UserButton />
            </Show>
          </Suspense>
        </div>
      </div>
    </nav>
  )
}