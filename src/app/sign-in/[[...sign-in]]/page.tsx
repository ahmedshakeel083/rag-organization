import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignInPage() {
  return (
    <Suspense>
      <div className="w-full flex justify-center items-center mt-10">
        <SignIn />
      </div>
    </Suspense>
  );
}
