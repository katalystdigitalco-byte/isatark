import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ShieldCheck, XCircle, Loader2 } from "lucide-react";

export type ReviewDecision = "approve" | "reject";

interface ReviewDecisionDialogProps {
  open: boolean;
  decision: ReviewDecision;
  title: string;
  subjectName?: string;
  isPending?: boolean;
  onCancel: () => void;
  onConfirm: (notes: string) => void;
}

export function ReviewDecisionDialog({
  open, decision, title, subjectName, isPending, onCancel, onConfirm,
}: ReviewDecisionDialogProps) {
  const [notes, setNotes] = useState("");
  const isApprove = decision === "approve";

  const handleConfirm = () => {
    onConfirm(notes.trim());
    setNotes("");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          setNotes("");
          onCancel();
        }
      }}
    >
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            {isApprove ? (
              <ShieldCheck className="h-5 w-5 text-green-400" />
            ) : (
              <XCircle className="h-5 w-5 text-destructive" />
            )}
            {title}
          </DialogTitle>
          <DialogDescription>
            {subjectName && <span className="font-medium text-foreground">{subjectName}</span>}
            {subjectName && " — "}
            {isApprove
              ? "Add an approval note. The decision and comment will be recorded and visible to the applicant."
              : "Add a reason for rejection. This comment will be saved on record and shown to the applicant."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2">
          <Label>{isApprove ? "Approval Comment *" : "Rejection Reason *"}</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              isApprove
                ? "e.g. Verified credentials and bar council ID."
                : "e.g. Documents could not be verified, please reapply with proof."
            }
            rows={4}
            className="bg-accent border-border"
          />
          <p className="text-xs text-muted-foreground">
            A comment is required so the applicant understands the decision.
          </p>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isPending || notes.trim().length === 0}
            className={
              isApprove
                ? "bg-green-600 hover:bg-green-700 text-white"
                : "bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            }
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isApprove ? "Confirm Approval" : "Confirm Rejection"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
