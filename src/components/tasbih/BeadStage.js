"use client";

import { useStrand } from "@/hooks/useStrand";
import { cn } from "@/lib/cn";
import { BeadRing } from "./BeadRing";

function Count({ count, target }) {
  const isFull = count >= target;
  return (
    <>
      <span
        key={count}
        className={cn(
          "font-heading leading-none font-bold tabular-nums drop-shadow-[0_2px_8px_rgb(0_0_0/0.5)] motion-safe:animate-pop",
          count > 999 ? "text-[2.5rem]" : "text-[3.75rem] short:text-[3rem]",
        )}
      >
        {count}
      </span>
      <span className="mt-1 text-sm text-mint">{isFull ? "Done. Tap to repeat" : `of ${target}`}</span>
    </>
  );
}

// The tasbih itself. Tap anywhere on it, or slide a bead to the left, to count one.
// Sliding to the right takes one back.
export function BeadStage({ phrase, count, onCount, onUndo }) {
  const { id, name, target } = phrase;
  const { canvasRef, hasFailed, stageProps } = useStrand({ id, count, target, onCount, onUndo });

  return (
    <button
      type="button"
      aria-label={`Count ${name}, ${count} of ${target} so far`}
      className="relative -mx-4 block max-h-110 min-h-62 short:min-h-58 flex-1 cursor-grab touch-pan-y rounded-[28px] select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-star active:cursor-grabbing"
      {...stageProps}
    >
      {hasFailed ? (
        <span className="absolute top-1/2 left-1/2 block size-60 transform-[translate(-50%,-50%)]">
          <BeadRing count={Math.min(count, target)} target={target} />
        </span>
      ) : (
        <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      )}
      <span
        className={cn(
          "pointer-events-none absolute left-1/2 flex transform-[translate(-50%,-50%)] flex-col items-center whitespace-nowrap",
          hasFailed ? "top-1/2" : "top-(--middle,40%)",
        )}
      >
        <Count count={count} target={target} />
      </span>
    </button>
  );
}
