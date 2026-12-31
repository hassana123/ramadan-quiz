import { Button } from "@/components/ui/Button";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { Dialog } from "@/components/ui/Dialog";

export function LeaveQuizDialog({ isOpen, onClose, answered, total, points, home }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Leave the quiz?">
      <div className="flex flex-col items-center px-5 pt-7 pb-4 text-center">
        <CoinIcon className="size-24" />
        <h2 className="mt-3.5 font-heading text-[1.6rem] font-medium">Leave the quiz?</h2>
        <p className="mt-2.5 mb-6 text-[0.95rem] leading-6 text-ink/75">
          You&apos;ve answered {answered} of {total} questions. If you leave now,{" "}
          {points > 0
            ? `you'll lose the ${points} points from this round.`
            : "this round won't be saved."}
        </p>
        <Button variant="dark" fullWidth onClick={onClose}>
          Keep playing
        </Button>
        <Button variant="link" href={home} className="mt-4 text-error">
          Leave quiz
        </Button>
      </div>
    </Dialog>
  );
}
