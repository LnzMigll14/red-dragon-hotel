import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "./forgot-form";

export const metadata: Metadata = { title: "Forgot your password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="font-display text-4xl leading-[1.05] font-semibold motion-safe:animate-rise md:text-5xl">Forgot your password?</h1>
      <ForgotForm />
      <p className="text-[15px] text-stone motion-safe:animate-rise motion-safe:[animation-delay:140ms]">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-dragon underline underline-offset-4">Sign in</Link>
      </p>
    </>
  );
}
