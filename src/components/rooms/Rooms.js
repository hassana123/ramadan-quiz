"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getRoomMessage, getRoomPath, isRoomCode } from "@/lib/rooms";
import { createRoom } from "@/services/rooms";
import { CodeField } from "./CodeField";
import { RoomGate } from "./RoomGate";
import { RoomHero } from "./RoomHero";
import { RoomScreen } from "./RoomScreen";

const rules = [
  { icon: "people", title: "Same question", detail: "for everyone, live" },
  { icon: "flame", title: "First gets 10", detail: "if it's right" },
  { icon: "alert", title: "One try", detail: "so think first" },
];

export function StartPage() {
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
    else setCodeError("Check the code. It has 6 letters and numbers.");
  }

  return (
    <RoomScreen hasNav className="pt-6 pb-8">
      <TopBar title="Play with friends" />
      <div className="mt-3">
        <RoomHero />
      </div>
      <h2 className="mt-3 text-center font-heading text-[clamp(1.6rem,8vw,2.1rem)] leading-tight font-semibold text-balance">
        Who will answer first?
      </h2>
      <p className="mt-2 text-center text-sm text-mint">10 live questions with your friends and family.</p>

      <Button
        variant="gold"
        fullWidth
        className="mt-6 min-h-16 rounded-3xl text-lg shadow-[0_6px_0_var(--color-coin-dark)]"
        icon={<Icon name="plus" className="size-6 [stroke-width:2.4]" />}
        isLoading={isCreating}
        onClick={create}
      >
        {isCreating ? "Making your room..." : "Create a room"}
      </Button>
      {createError && (
        <p role="alert" className="mt-5 text-center text-sm text-star">
          {createError}
        </p>
      )}

      <form onSubmit={join} noValidate className="mt-9 rounded-[28px] border border-white/15 bg-hill-dark/70 p-5">
        <CodeField
          value={code}
          error={codeError}
          onChange={(next) => {
            setCode(next);
            setCodeError(null);
          }}
        />
        <Button type="submit" variant={isRoomCode(code) ? "leaf" : "outline"} fullWidth className="mt-4 min-h-14 rounded-2xl">
          Join the room
        </Button>
      </form>

      <ul className="mt-7 grid grid-cols-3 gap-2 text-center">
        {rules.map(({ icon, title, detail }) => (
          <li key={title}>
            <Icon name={icon} className="mx-auto size-6 text-star" />
            <p className="mt-2 text-sm font-semibold">{title}</p>
            <p className="text-xs leading-5 text-mint">{detail}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-xs text-mint">Room points don&apos;t change the leaderboard.</p>
    </RoomScreen>
  );
}

export function Rooms() {
  return (
    <RoomGate>
      <StartPage />
    </RoomGate>
  );
}
