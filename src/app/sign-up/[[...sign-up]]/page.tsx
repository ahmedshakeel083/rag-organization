import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignUpPage() {
  return (
    <Suspense>
      <div className="w-full flex justify-center items-center mt-10">
        <SignUp />
      </div>
    </Suspense>
  );
}
