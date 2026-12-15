import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <>
      <h1 className="font-display text-4xl leading-[1.05] font-semibold md:text-5xl motion-safe:animate-rise">Create your account</h1>
      <SignupForm />
      <p className="text-[15px] text-stone motion-safe:animate-rise motion-safe:[animation-delay:140ms]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-dragon underline underline-offset-4">Sign in</Link>
      </p>
    </>
  );
}
