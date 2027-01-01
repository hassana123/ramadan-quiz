import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

// Going out for a moment keeps someone's place. The creator can also end the room for everyone,
// and the others can leave it.
export function LeaveDialog({ room, isOpen, onClose, onGoOut, onLeave, onEnd }) {
  const isPlaying = room.status === "playing";
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Going out?">
      <div className="px-5 pt-7 pb-4 text-center">
        <h2 className="font-heading text-[1.6rem] font-medium">Going out?</h2>
        <p className="mt-2.5 mb-6 text-[0.95rem] leading-6 text-ink/75">
          We&apos;ll keep your place{isPlaying && ", but the game goes on without you"}. Look for the
          banner to come back.
        </p>
        <Button variant="dark" fullWidth onClick={onClose}>
          {isPlaying ? "Keep playing" : "Stay here"}
        </Button>
        <Button variant="plain" fullWidth className="mt-5" onClick={onGoOut}>
          Go out, keep my place
        </Button>
        <Button variant="link" className="mt-3 text-sm text-error" onClick={room.is_creator ? onEnd : onLeave}>
          {room.is_creator ? "End the room for everyone" : "Leave for good"}
        </Button>
      </div>
    </Dialog>
  );
}
