"use client";

import * as React from "react";
import { Flag, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { REPORT_REASONS, type ReportReason } from "@/lib/constants";

interface ReportDialogProps {
  targetUser: {
    id: string;
    name: string;
  };
  trigger?: React.ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ReportDialog({
  targetUser,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
}: ReportDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setIsOpen = setControlledOpen || setInternalOpen;

  const [reason, setReason] = React.useState<ReportReason | "">("");
  const [details, setDetails] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      toast.error("Please select a reason for the report.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportedUserId: targetUser.id,
          reason,
          details: details.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit report");
      }

      toast.success("Report submitted successfully. Our team will review it.");
      setIsOpen(false);
      setReason("");
      setDetails("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to submit report");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent className="rounded-2xl max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <div className="size-11 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-2">
              <Flag className="size-6" />
            </div>
            <DialogTitle className="font-heading font-bold text-xl">
              Report {targetUser.name}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground pt-1 leading-relaxed">
              Help us keep StudySphere safe. Reports are confidential and reviewed directly by our administration team.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="report-reason" className="text-xs font-semibold">
                Reason for report <span className="text-destructive">*</span>
              </Label>
              <Select
                value={reason}
                onValueChange={(val) => setReason(val as ReportReason)}
              >
                <SelectTrigger id="report-reason" className="rounded-xl w-full">
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {REPORT_REASONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="report-details" className="text-xs font-semibold">
                  Additional Details (Optional)
                </Label>
                <span className="text-[10px] text-muted-foreground font-mono">
                  {details.length}/500
                </span>
              </div>
              <Textarea
                id="report-details"
                value={details}
                onChange={(e) => setDetails(e.target.value.slice(0, 500))}
                placeholder="Provide any additional context or describe what happened..."
                rows={3}
                className="rounded-xl resize-none text-sm"
              />
            </div>
          </div>

          <DialogFooter className="pt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setIsOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!reason || isSubmitting}
              className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-1.5"
            >
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              Submit Report
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
