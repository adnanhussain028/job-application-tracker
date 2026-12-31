import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export default function SimilarApplicationDialog({
  warning, formData, editing, pending, onCancel, onConfirm,
}) {
  if (!warning) return null;

  return (
    <AlertDialog open onOpenChange={(open) => {
      if (!open && !pending) onCancel();
    }}>
      <AlertDialogContent className="max-h-[90dvh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Similar application found</AlertDialogTitle>
          <AlertDialogDescription className="break-words">
            You already have a record for {formData.position} at {formData.company}.
            {editing ? " Save these changes anyway?" : " Is this a separate application?"}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ul className="divide-y text-sm">
          {warning.matches.map((item, i) => (
            <li key={i} className="flex flex-wrap justify-between gap-2 py-2">
              <span className="break-all">{item.location || "No location"}</span>
              <span>{item.appliedDate?.slice(0, 10) || "No date"} · {item.status}</span>
            </li>
          ))}
        </ul>
        {warning.hasMore && <p className="text-sm">Showing the five most recent matches.</p>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button type="button" disabled={pending} onClick={onConfirm}>
            {pending ? "Saving…" : editing ? "Save anyway" : "Add anyway"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
