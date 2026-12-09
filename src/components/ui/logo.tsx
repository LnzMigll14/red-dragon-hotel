import Image from "next/image";

// The dragon on its own, 44px square.
// shortcut: crops the dragon out of the full-logo PNG; swap for an SVG mark once it's redrawn
export function LogoMark({ eager = false }: { eager?: boolean }) {
  return (
    <span className="relative block size-11 overflow-hidden">
      <Image
        src="/brand/logo-transparent.png"
        alt=""
        width={73}
        height={73}
        loading={eager ? "eager" : undefined}
        className="absolute -top-1 -left-[15px] max-w-none"
      />
    </span>
  );
}
