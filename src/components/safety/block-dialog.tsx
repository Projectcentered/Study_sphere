"use client";

import * as React from "react";
import { Ban, Loader2 } from "lucide-react";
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

interface BlockDialogProps {
  targetUser: {
    id: string;
    name: string;
  };
  trigger?: React.ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onBlocked?: () => void;
}

export function BlockDialog({
  targetUser,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  onBlocked,
}: BlockDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setIsOpen = setControlledOpen || setInternalOpen;

  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleBlock = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blockedId: targetUser.id }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to block user");
      }

      toast.success(`${targetUser.name} has been blocked.`);
      setIsOpen(false);
      if (onBlocked) {
        onBlocked();
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to block user");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent className="rounded-2xl max-w-md">
        <DialogHeader>
          <div className="size-11 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
            <Ban className="size-6" />
          </div>
          <DialogTitle className="font-heading font-bold text-xl">
            Block {targetUser.name}?
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground pt-1.5 leading-relaxed">
            When you block {targetUser.name}:
            <ul className="list-disc list-inside mt-2 space-y-1 text-xs text-foreground/80">
              <li>They will not see you in Find Peers.</li>
              <li>They will not be able to send you study requests.</li>
              <li>They will not be able to message you or view your profile.</li>
            </ul>
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="pt-3 gap-2">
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
            type="button"
            variant="destructive"
            disabled={isSubmitting}
            onClick={handleBlock}
            className="rounded-xl font-bold gap-1.5"
          >
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            Confirm Block
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
