"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import moon from "@/assets/onboarding/moon.png";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/dates";
import { getDayLabel, getDayLook } from "./dayLooks";

const STEP = 76; // the width of one day, in pixels
const HEIGHTS = [0, 14, 22, 14]; // how far down each day sits, so the path winds
const getHeight = (index) => HEIGHTS[index % HEIGHTS.length];

const colors = {
  today: "bg-star text-coffee shadow-[0_5px_0_var(--color-coin-dark)]",
  done: "bg-leaf text-night shadow-[0_5px_0_var(--color-leaf-dark)]",
  open: "bg-white text-night shadow-[0_5px_0_var(--color-mist)]",
  locked: "bg-night-light text-white/75 shadow-[0_5px_0_var(--color-night)]",
};

// The selected day is gold, unless it is done or locked.
function getColor(day, isSelected) {
  const look = getDayLook(day);
  return colors[look === "open" && isSelected ? "today" : look];
}

function getCaption({ isOpen, isToday, opensOn, result }) {
  if (isToday) return "Today";
  if (!isOpen) return formatShortDate(opensOn);
  return result ? `${result.correct}/${result.total}` : "";
}

// The dotted line from one day to the next.
function Trail({ index }) {
  return (
    <svg
      aria-hidden="true"
      width={STEP}
      height="70"
      className="absolute top-0 left-1/2 stroke-white/45"
    >
      <line
        x1="0"
        y1={36 + getHeight(index)}
        x2={STEP}
        y2={36 + getHeight(index + 1)}
        strokeWidth="3"
        strokeDasharray="1 8"
        strokeLinecap="round"
      />
    </svg>
  );
}

// The 30 days on a path to Eid that people swipe along. The selected day stays in the middle.
export function RamadanPath({ days, selected, onSelect }) {
  const list = useRef(null);
  const hasMoved = useRef(false);

  useEffect(() => {
    const day = list.current.children[selected - 1];
    list.current.scrollTo({
      left: day.offsetLeft - (list.current.clientWidth - STEP) / 2,
      behavior: hasMoved.current ? "auto" : "instant", // "auto" follows the scroll-smooth class
    });
    hasMoved.current = true;
  }, [selected]);

  return (
    <ol
      ref={list}
      aria-label="The 30 days"
      className="relative -mx-4 flex overflow-x-auto px-[calc(50%-38px)] motion-safe:scroll-smooth [scrollbar-width:none]"
    >
      {days.map((day, index) => {
        const isSelected = day.number === selected;
        return (
          <li key={day.number} className="relative h-28 shrink-0" style={{ width: STEP }}>
            <Trail index={index} />
            <button
              type="button"
              aria-label={getDayLabel(day)}
              aria-pressed={isSelected}
              onClick={() => onSelect(day.number)}
              className="group absolute inset-x-0 flex flex-col items-center focus-visible:outline-none"
              style={{ top: getHeight(index) }}
            >
              <span className="grid h-18 place-items-center">
                <span
                  className={cn(
                    "grid place-items-center rounded-full font-heading font-semibold tabular-nums transition-all group-focus-visible:outline-3 group-focus-visible:outline-offset-2 group-focus-visible:outline-star",
                    isSelected ? "size-16 border-3 border-white text-2xl" : "size-12 text-base",
                    getColor(day, isSelected),
                  )}
                >
                  {day.number}
                </span>
              </span>
              <span className={cn("text-xs tabular-nums", isSelected && "font-semibold")}>
                {getCaption(day)}
              </span>
            </button>
          </li>
        );
      })}
      <li className="h-28 shrink-0 text-center" style={{ width: STEP, paddingTop: getHeight(30) }}>
        <span className="grid h-18 place-items-center">
          <Image src={moon} alt="" className="w-11" />
        </span>
        <span className="text-xs">Eid</span>
      </li>
    </ol>
  );
}
