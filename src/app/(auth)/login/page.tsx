import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="font-display text-4xl leading-[1.05] font-semibold md:text-5xl motion-safe:animate-rise">Welcome back</h1>
      <LoginForm />
      <p className="text-[15px] text-stone motion-safe:animate-rise motion-safe:[animation-delay:140ms]">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-dragon underline underline-offset-4">Create an account</Link>
      </p>
    </>
  );
}
