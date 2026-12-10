import Image from "next/image";

const WORD = "RED DRAGON";

// Runs in <head>, before the first paint. Shows the intro once per browser session and never
// under reduced motion. The curtain lifts once the page has loaded: after 1.9s at the earliest
// (so the lockup finishes drawing), 3.5s at the latest (so a slow page never traps the guest).
// States on <html data-intro>: "on" → "leaving" (curtain lifts) → removed (preloader hidden).
export const PRELOADER_SCRIPT = `(function(){try{
var d=document.documentElement;
if(sessionStorage.getItem("rd-intro")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
sessionStorage.setItem("rd-intro","1");
d.dataset.intro="on";
var t0=Date.now(),done=false,stop=function(e){e.preventDefault()};
addEventListener("wheel",stop,{passive:false});
addEventListener("touchmove",stop,{passive:false});
function leave(){if(done)return;done=true;
removeEventListener("wheel",stop);removeEventListener("touchmove",stop);
d.dataset.intro="leaving";
setTimeout(function(){delete d.dataset.intro},1300)}
addEventListener("load",function(){setTimeout(leave,Math.max(0,1900-(Date.now()-t0)))});
setTimeout(leave,3500)
}catch(e){}})()`;

// The intro curtain. Hidden unless the script above marked <html data-intro>. All of its motion
// is CSS (globals.css, "Preloader"), so it plays from the first paint, before React has loaded.
export function Preloader() {
  return (
    <div aria-hidden className="preloader">
      <div className="preloader-panel bg-ivory" />
      {/* A fine red line that rides the curtain's edge as it lifts */}
      <div className="preloader-edge" />

      <div className="preloader-lockup">
        <Image
          src="/brand/dragon-mark.png"
          alt=""
          width={112}
          height={112}
          loading="eager"
          className="preloader-mark size-24 md:size-28"
        />
        <span className="preloader-word mt-5 pl-[0.14em] font-display text-[32px] leading-none font-semibold tracking-[0.14em] text-ink md:text-[44px]">
          {[...WORD].map((letter, i) => (
            <span key={i} className="preloader-letter" style={{ "--i": i } as React.CSSProperties}>
              {letter === " " ? " " : letter}
            </span>
          ))}
        </span>
        <span className="mt-3 flex items-center gap-4 text-[11px] font-semibold tracking-[0.5em] text-dragon">
          <span className="preloader-rule origin-right" />
          <span className="preloader-hotel pl-[0.5em]">HOTEL</span>
          <span className="preloader-rule origin-left" />
        </span>
      </div>
    </div>
  );
}
