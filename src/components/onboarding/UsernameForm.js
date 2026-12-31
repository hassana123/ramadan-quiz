"use client";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { useUsernameForm } from "@/hooks/useUsernameForm";
import { USERNAME_MAX } from "@/lib/username";

export function UsernameForm() {
  const form = useUsernameForm();
  const { value, error, suggestions, isGuest, isLoading, isSaving, canSkip } = form;
  const { setValue, submit, skip } = form;

  function handleSubmit(event) {
    event.preventDefault();
    submit();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col">
      <h1 className="text-center font-heading text-[clamp(1.5rem,7.6vw,2.05rem)] leading-tight font-medium tracking-tight">
        What should we call you?
      </h1>
      <p className="mt-4 min-h-12 text-center font-heading text-sm">
        {isGuest
          ? "This name appears on the leaderboard with a Guest badge. Sign in any time to keep your points."
          : "This name appears on the leaderboard."}
      </p>

      <TextField
        className="mt-10"
        label="Username"
        placeholder={isGuest ? "Enter your name" : "Enter a unique name"}
        autoComplete="nickname"
        maxLength={USERNAME_MAX * 2}
        value={value}
        error={error}
        onChange={(event) => setValue(event.target.value)}
      />

      {suggestions.length > 0 && (
        <div className="mt-5">
          <p className="text-sm text-muted">These are free. Tap one to use it.</p>
          <ul className="mt-3 flex flex-wrap gap-2.5">
            {suggestions.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => setValue(name)}
                  className="min-h-11 rounded-full border border-leaf bg-selected px-4 text-sm font-medium text-night focus-visible:outline-3 focus-visible:outline-star"
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-auto flex flex-col items-center gap-6 pt-12">
        <Button type="submit" variant="dark" fullWidth isLoading={isSaving} disabled={isLoading}>
          Proceed
        </Button>
        {canSkip && (
          <Button variant="link" onClick={skip} disabled={isSaving}>
            Skip
          </Button>
        )}
      </div>
    </form>
  );
}
