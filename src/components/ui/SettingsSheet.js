import { Button } from "./Button";
import { Dialog } from "./Dialog";
import { SheetTitle } from "./SheetTitle";

// Settings in a sheet at the bottom. Changes count straight away, so there is only "Done".
export function SettingsSheet({ title, isOpen, onClose, children }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label={title} place="sheet">
      <div className="space-y-6 px-4 pt-5 pb-8">
        <SheetTitle onClose={onClose}>{title}</SheetTitle>
        {children}
        <Button variant="dark" fullWidth onClick={onClose}>
          Done
        </Button>
      </div>
    </Dialog>
  );
}
