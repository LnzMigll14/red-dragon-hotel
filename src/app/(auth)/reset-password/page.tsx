import type { Metadata } from "next";
import { ResetForm } from "./reset-form";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <>
      <h1 className="font-display text-4xl leading-[1.05] font-semibold motion-safe:animate-rise md:text-5xl">Choose a new password</h1>
      <ResetForm />
    </>
  );
}
