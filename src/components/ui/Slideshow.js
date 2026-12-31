"use client";

import Image from "next/image";
import { useSlideshow } from "@/hooks/useSlideshow";
import { cn } from "@/lib/cn";

// Photos that slowly dissolve into each other, to go behind white text.
// photos: [{ src, focus, shade }]. It fills its parent, which needs a position and a height.
export function Slideshow({ photos, seconds = 7 }) {
  const show = useSlideshow(photos.length, seconds);

  return photos.map(({ src, focus = "center", shade = 0 }, index) => {
    if (!show.isNeeded(index)) return null;
    const isCurrent = index === show.current;
    // The new photo fades in on top of the last one, so the background never shows through.
    return (
      <div
        key={src.src}
        className={cn(
          "absolute inset-0",
          !isCurrent && index !== show.previous && "opacity-0",
          isCurrent && "z-1",
          isCurrent && show.previous !== null && "animate-dissolve",
        )}
      >
        <Image
          src={src}
          alt=""
          fill
          sizes="max(100vw, 1050px)" // on phones only the middle of a wide photo shows
          loading="eager"
          onLoad={() => show.markLoaded(index)}
          className="object-cover"
          style={{ objectPosition: focus }}
        />
        <div className="absolute inset-0 bg-night-top" style={{ opacity: shade }} />
      </div>
    );
  });
}
