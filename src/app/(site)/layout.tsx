import { AnimatedNav } from "@/components/ui/animated-nav";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AnimatedNav />
      {children}
    </>
  );
}