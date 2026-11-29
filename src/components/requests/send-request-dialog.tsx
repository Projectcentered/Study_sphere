"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Send, Check, Loader2, BookOpen } from "lucide-react";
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
import { MAX_MESSAGE_WORDS } from "@/lib/constants";

interface SendRequestDialogProps {
  targetUser: {
    id: string;
    name: string;
  };
  sharedTopics: string[];
  trigger?: React.ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
}

export function SendRequestDialog({
  targetUser,
  sharedTopics,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  onSuccess,
}: SendRequestDialogProps) {
  const prefersReduced = useReducedMotion();
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setIsOpen = setControlledOpen || setInternalOpen;

  const [selectedTopic, setSelectedTopic] = React.useState<string>(
    sharedTopics[0] || ""
  );
  const [message, setMessage] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);

  // Word count calculation
  const words = message.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const isOverLimit = wordCount > MAX_MESSAGE_WORDS;
  const effectiveTopic = selectedTopic || sharedTopics[0] || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveTopic) {
      toast.error("Please pick a shared topic.");
      return;
    }
    if (wordCount === 0) {
      toast.error("Please write a short introductory message.");
      return;
    }
    if (isOverLimit) {
      toast.error(`Message cannot exceed ${MAX_MESSAGE_WORDS} words.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toUserId: targetUser.id,
          topic: effectiveTopic,
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send study request");
      }

      setIsSuccess(true);
      toast.success("Study request sent successfully!");

      setTimeout(() => {
        setIsOpen(false);
        setIsSuccess(false);
        setMessage("");
        if (onSuccess) onSuccess();
      }, 1200);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send request");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent className="rounded-2xl max-w-md">
        {isSuccess ? (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
              animate={prefersReduced ? { opacity: 1 } : { scale: 1, opacity: 1 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="size-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center ring-2 ring-emerald-500/30"
            >
              <Check className="size-8 stroke-[3]" />
            </motion.div>
            <h3 className="font-heading font-bold text-xl text-foreground">
              Request Sent!
            </h3>
            <p className="text-xs text-muted-foreground max-w-xs">
              {targetUser.name} will receive your invitation. Once accepted, your private chat will unlock.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2">
                <Send className="size-5" />
              </div>
              <DialogTitle className="font-heading font-bold text-xl">
                Send Study Request
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground pt-1 leading-relaxed">
                Invite {targetUser.name} to study together. Select one of your shared topics and write a brief note.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="request-topic" className="text-xs font-semibold">
                  Study Topic <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={effectiveTopic}
                  onValueChange={(val) => {
                    if (val) setSelectedTopic(val);
                  }}
                >
                  <SelectTrigger id="request-topic" className="rounded-xl w-full">
                    <SelectValue placeholder="Select shared topic" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {sharedTopics.map((t) => (
                      <SelectItem key={t} value={t}>
                        <div className="flex items-center gap-1.5">
                          <BookOpen className="size-3.5 text-primary" />
                          <span>{t}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="request-message" className="text-xs font-semibold">
                    Message <span className="text-destructive">*</span>
                  </Label>
                  <span
                    className={`text-[10px] font-mono ${
                      isOverLimit ? "text-destructive font-bold" : "text-muted-foreground"
                    }`}
                  >
                    {wordCount} / {MAX_MESSAGE_WORDS} words
                  </span>
                </div>
                <Textarea
                  id="request-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Hi ${targetUser.name}! I'm studying ${effectiveTopic || "this topic"} and would love to pair up for weekly practice.`}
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
                disabled={!selectedTopic || wordCount === 0 || isOverLimit || isSubmitting}
                className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-1.5"
              >
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-3.5" />
                )}
                Send Request
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
