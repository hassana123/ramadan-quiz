"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { cn } from "@/lib/cn";
import { getRoomMessage, getRoomPath, ROOM_SIZES } from "@/lib/rooms";
import { createRoom } from "@/services/rooms";

const USUAL_SIZE = 4;

function CreateForm({ onClose }) {
  const router = useRouter();
  const [most, setMost] = useState(USUAL_SIZE);
  const [error, setError] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  async function create(event) {
    event.preventDefault();
    setIsCreating(true);
    setError(null);
    try {
      router.push(getRoomPath(await createRoom(most)));
    } catch ({ message }) {
      setError(getRoomMessage(message));
      setIsCreating(false);
    }
  }

  return (
    <form onSubmit={create} className="px-4 pt-5 pb-8">
      <SheetTitle onClose={onClose}>How many can play?</SheetTitle>
      <p className="mt-1 text-sm text-muted">The most people in the room, with you. Fewer is fine too.</p>
      <div role="group" aria-label="Most players" className="mt-5 grid grid-cols-5 gap-2.5">
        {ROOM_SIZES.map((size) => (
          <button
            key={size}
            type="button"
            aria-pressed={size === most}
            aria-label={`${size} players`}
            onClick={() => setMost(size)}
            className={cn(
              "min-h-14 rounded-2xl font-heading text-xl font-medium transition focus-visible:outline-3 focus-visible:outline-star active:translate-y-0.5",
              size === most
                ? "bg-night text-star shadow-[0_4px_0_var(--color-gold)]"
                : "bg-mist/60 text-night shadow-[0_4px_0_var(--color-mist)]",
            )}
          >
            {size}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-5 text-center text-sm text-error">
          {error}
        </p>
      )}
      <Button type="submit" variant="dark" fullWidth className="mt-7" isLoading={isCreating}>
        {isCreating ? "Making your room..." : `Create a room for ${most}`}
      </Button>
    </form>
  );
}

// Choosing the size of a new room, before it opens.
export function CreateSheet({ isOpen, onClose }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Create a room" place="sheet">
      <CreateForm onClose={onClose} />
    </Dialog>
  );
}
