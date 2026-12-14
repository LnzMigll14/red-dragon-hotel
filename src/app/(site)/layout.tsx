import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNav } from "@/components/layout/site-nav";
import { isSignedIn } from "@/lib/auth";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav signedIn={isSignedIn()} />
      {children}
      <SiteFooter />
    </>
  );
}
