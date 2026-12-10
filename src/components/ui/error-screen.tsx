import { LogoMark } from "./logo";

// The ink outline button, for the quieter second action
export const outlineButton =
  "inline-flex min-h-12 items-center rounded-sm border border-ink px-7 font-semibold transition-[background-color,color,scale] duration-150 ease-out-strong hover:bg-ink hover:text-ivory active:scale-[0.97]";

type Props = { eyebrow: string; title: string; children: React.ReactNode; actions: React.ReactNode };

// Shared by the 404 and error pages: the dragon, a calm headline and a clear way back
export function ErrorScreen({ eyebrow, title, children, actions }: Props) {
  return (
    <main className="site-container grid min-h-[80svh] place-items-center pt-32 pb-24">
      <div className="flex max-w-[560px] flex-col items-center gap-6 text-center">
        <span className="motion-safe:animate-rise">
          <LogoMark eager />
        </span>
        <p className="eyebrow flex items-center gap-4 text-dragon motion-safe:animate-rise motion-safe:[animation-delay:80ms]">
          <span aria-hidden className="h-px w-8 bg-gold" />
          {eyebrow}
          <span aria-hidden className="h-px w-8 bg-gold" />
        </p>
        <h1 className="font-display text-4xl leading-[1.05] font-semibold text-balance motion-safe:animate-rise motion-safe:[animation-delay:160ms] md:text-[56px]">
          {title}
        </h1>
        <div className="text-[17px] leading-relaxed text-ink/80 motion-safe:animate-rise motion-safe:[animation-delay:240ms]">
          {children}
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-3 motion-safe:animate-rise motion-safe:[animation-delay:320ms]">
          {actions}
        </div>
      </div>
    </main>
  );
}
