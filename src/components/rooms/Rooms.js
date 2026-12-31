"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { cleanRoomCode, getRoomMessage, getRoomPath, isRoomCode } from "@/lib/rooms";
import { createRoom } from "@/services/rooms";
import { RoomGate } from "./RoomGate";

const steps = [
  "Everyone gets the same question at the same time.",
  "The first right answer gets 10 points.",
  "You get one try for each question, so think before you tap.",
];

function StartPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(null);
  const [createError, setCreateError] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  async function create() {
    setIsCreating(true);
    setCreateError(null);
    try {
      router.push(getRoomPath(await createRoom()));
    } catch ({ message }) {
      setCreateError(getRoomMessage(message));
    }
    setIsCreating(false);
  }

  function join(event) {
    event.preventDefault();
    if (isRoomCode(code)) router.push(getRoomPath(code));
    else setCodeError("A room code has 6 letters and numbers.");
  }

  return (
    <SheetScreen
      hasNav
      className="gap-8 pt-10 pb-10"
      header={
        <div className="w-full py-6">
          <TopBar title="Play with friends" />
          <p className="mt-4 text-center font-heading text-sm">
            10 questions, live. Be right, and be first.
          </p>
        </div>
      }
    >
      <ol className="space-y-3">
        {steps.map((step, index) => (
          <li key={step} className="flex items-center gap-3.5 font-heading text-sm leading-5.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mist font-semibold text-night">
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <div>
        <Button variant="dark" fullWidth isLoading={isCreating} onClick={create}>
          {isCreating ? "Making your room..." : "Create a room"}
        </Button>
        {createError && (
          <p role="alert" className="mt-5 text-center text-sm text-error">
            {createError}
          </p>
        )}
      </div>
      <Card className="rounded-[24px] p-5">
        <form onSubmit={join} noValidate>
          <TextField
            label="Have a code?"
            placeholder="Such as AB3K9Z"
            autoComplete="off"
            autoCapitalize="characters"
            value={code}
            error={codeError}
            onChange={(event) => {
              setCode(cleanRoomCode(event.target.value));
              setCodeError(null);
            }}
          />
          <Button type="submit" variant="leaf" fullWidth className="mt-4 min-h-14 rounded-2xl">
            Join the room
          </Button>
        </form>
      </Card>
      <p className="text-center text-sm text-muted">Room points don&apos;t change the leaderboard.</p>
    </SheetScreen>
  );
}

export function Rooms() {
  return (
    <RoomGate>
      <StartPage />
    </RoomGate>
  );
}
