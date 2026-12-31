import { Button } from "@/components/ui/Button";

const messages = {
  loading: "Loading...",
  failed: "We couldn't load this. Check your connection and try again.",
  "not-set-up": "These numbers need one more step. Run the newest file from supabase/migrations in Supabase, then try again.",
};

// Shown while something loads, or when it didn't.
export function LoadState({ status, onRetry }) {
  return (
    <div className="space-y-4 py-10 text-center text-sm">
      <p role={status === "loading" ? "status" : "alert"} className="mx-auto max-w-sm leading-5.5 wrap-anywhere">
        {messages[status]}
      </p>
      {status !== "loading" && (
        <Button variant="leaf" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
