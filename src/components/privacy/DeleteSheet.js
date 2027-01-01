import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SheetTitle } from "@/components/ui/SheetTitle";

// Asks once more, because it can't be undone. deletion: from useDeleteData
export function DeleteSheet({ isOpen, onClose, isGuest, deletion }) {
  const { status, start } = deletion;
  const title = isGuest ? "Delete my data?" : "Delete my account?";
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label={title} place="sheet">
      <div className="px-4 pt-5 pb-8">
        <SheetTitle onClose={onClose}>{title}</SheetTitle>
        <p className="mt-3 leading-6.5">
          Your {isGuest ? "name" : "account, username"}, points, badges, deeds, fasts, Qur&apos;an progress and everything
          you saved will be deleted, here and on our database. <strong>It can&apos;t be undone.</strong>
        </p>
        {status === "failed" && (
          <p role="alert" className="mt-4 rounded-2xl bg-tint-pink px-4 py-3 text-sm leading-5.5">
            It didn&apos;t work, so nothing was deleted from your phone. Check your internet and try again.
          </p>
        )}
        <div className="mt-6 space-y-3">
          <Button variant="plain" fullWidth className="min-h-14 rounded-3xl!" onClick={onClose}>
            Keep {isGuest ? "my data" : "my account"}
          </Button>
          <Button
            variant="danger"
            fullWidth
            className="min-h-14 rounded-3xl!"
            isLoading={status === "deleting"}
            onClick={start}
          >
            {status === "deleting" ? "Deleting..." : "Delete everything"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
