import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNav } from "@/components/layout/site-nav";
import { isSignedIn } from "@/lib/auth";
import { ErrorScreen, outlineButton } from "@/components/ui/error-screen";

export const metadata: Metadata = { title: "Page not found" };

// The root 404 replaces everything below the root layout, so it brings its own nav and footer
export default function NotFound() {
  return (
    <>
      <SiteNav signedIn={isSignedIn()} />
      <ErrorScreen
        eyebrow="Page not found"
        title="This door doesn't lead anywhere"
        actions={
          <>
            <Link href="/rooms" className="button-primary">
              See our rooms
            </Link>
            <Link href="/" className={outlineButton}>
              Back to the hotel
            </Link>
          </>
        }
      >
        <p>The page may have moved, or the link has a typo. The rest of the hotel is right where you left it.</p>
      </ErrorScreen>
      <SiteFooter />
    </>
  );
}
