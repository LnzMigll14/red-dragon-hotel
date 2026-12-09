import { AnimatedNav } from "@/components/ui/animated-nav";
import {SiteFooter} from "@/components/site-footer"

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AnimatedNav />
      {children}
      <SiteFooter/>
    </>
  );
}