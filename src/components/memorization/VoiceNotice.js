import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SheetTitle } from "@/components/ui/SheetTitle";

// Shown once, before the microphone is used for the first time.
export function VoiceNotice({ isOpen, onClose, onAgree }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Before you recite" place="sheet">
      <div className="space-y-4 px-4 pt-5 pb-8 leading-6">
        <SheetTitle onClose={onClose}>Before you recite</SheetTitle>
        <p>
          Your browser turns your voice into words, and Hallaly compares them with the verse. Some
          browsers send the sound to their own service, such as Google or Apple, to do this.
        </p>
        <p>Hallaly doesn&apos;t record or keep your voice.</p>
        <p>
          It checks your words only. It can&apos;t judge tajweed and it can make mistakes, so keep
          reciting to a teacher when you can.
        </p>
        <Button variant="dark" fullWidth onClick={onAgree}>
          Start reciting
        </Button>
      </div>
    </Dialog>
  );
}
