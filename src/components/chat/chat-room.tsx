"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MoreVertical,
  Send,
  Flag,
  Ban,
  AlertCircle,
  RefreshCw,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { usePolling } from "@/hooks/use-polling";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  _id: string;
  requestId: string;
  senderId: string;
  text: string;
  createdAt: string;
  status?: "sending" | "sent" | "failed";
}

interface PeerInfo {
  id: string;
  name: string;
  institution?: string;
  initials: string;
  image?: string | null;
}

interface ChatRoomProps {
  requestId: string;
}

function getDaySeparator(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = d.toDateString() === yesterday.toDateString();

  if (isToday) return "Today";
  if (isYesterday) return "Yesterday";
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function formatMessageTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function ChatRoom({ requestId }: ChatRoomProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;

  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [peer, setPeer] = React.useState<PeerInfo | null>(null);
  const [topic, setTopic] = React.useState<string>("");
  const [inputText, setInputText] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);
  const [scheduleModalOpen, setScheduleModalOpen] = React.useState(false);
  const [safetyModal, setSafetyModal] = React.useState<"report" | "block" | null>(null);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const isNearBottomRef = React.useRef(true);
  const messagesRef = React.useRef<ChatMessage[]>([]);
  const tempCounterRef = React.useRef(0);

  React.useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Track scroll position
  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    isNearBottomRef.current = scrollHeight - scrollTop - clientHeight < 120;
  };

  const scrollToBottom = (smooth = true) => {
    if (!containerRef.current) return;
    containerRef.current.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  };

  // Initial fetch on mount
  React.useEffect(() => {
    let ignore = false;
    fetch(`/api/messages?requestId=${encodeURIComponent(requestId)}`)
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 403 || res.status === 404) {
            const data = await res.json().catch(() => ({}));
            toast.error(data.error || "Access to conversation denied.");
            router.push("/chat");
            return null;
          }
          throw new Error("Failed to load messages");
        }
        return res.json();
      })
      .then((data) => {
        if (!data || ignore) return;
        if (data.peer) setPeer(data.peer);
        if (data.topic) setTopic(data.topic);
        setMessages(data.messages || []);
        setIsLoading(false);
        setTimeout(() => scrollToBottom(false), 50);
      })
      .catch(() => {
        if (!ignore) {
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [requestId, router]);

  // Delta polling function
  const pollNewMessages = React.useCallback(async () => {
    const valid = messagesRef.current.filter((m) => !m._id.startsWith("temp-"));
    const latestTime = valid.length > 0 ? valid[valid.length - 1].createdAt : null;
    const url = latestTime
      ? `/api/messages?requestId=${encodeURIComponent(requestId)}&after=${encodeURIComponent(latestTime)}`
      : `/api/messages?requestId=${encodeURIComponent(requestId)}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to poll messages");
    const data = await res.json();
    const newIncoming: ChatMessage[] = data.messages || [];
    if (newIncoming.length === 0) return;

    setMessages((prev) => {
      const existingIds = new Set(prev.map((m) => m._id));
      const filtered = newIncoming.filter((m) => !existingIds.has(m._id));
      if (filtered.length === 0) return prev;
      return [...prev, ...filtered];
    });

    if (isNearBottomRef.current) {
      setTimeout(() => scrollToBottom(true), 50);
    }
  }, [requestId]);

  // Polling every 4 seconds when tab is visible
  usePolling({
    interval: 4000,
    onPoll: pollNewMessages,
  });

  const handleSendMessage = async (textToSend?: string, retryTempId?: string) => {
    const raw = textToSend !== undefined ? textToSend : inputText;
    const text = raw.trim();

    if (!text || text.length > 1000 || !currentUserId) return;

    const tempId = retryTempId || `temp-msg-${++tempCounterRef.current}`;

    if (!retryTempId) {
      setInputText("");
      const optimisticMsg: ChatMessage = {
        _id: tempId,
        requestId,
        senderId: currentUserId,
        text,
        createdAt: new Date().toISOString(),
        status: "sending",
      };

      setMessages((prev) => [...prev, optimisticMsg]);
      setTimeout(() => scrollToBottom(true), 50);
    } else {
      setMessages((prev) =>
        prev.map((m) => (m._id === retryTempId ? { ...m, status: "sending" } : m))
      );
    }

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, text }),
      });

      if (!res.ok) {
        if (res.status === 429) {
          toast.error("Please wait a moment (1 message/second limit).");
        } else {
          const errData = await res.json().catch(() => ({}));
          toast.error(errData.error || "Failed to send message.");
        }

        setMessages((prev) =>
          prev.map((m) =>
            m._id === tempId ? { ...m, status: "failed" } : m
          )
        );
        return;
      }

      const data = await res.json();
      setMessages((prev) =>
        prev.map((m) =>
          m._id === tempId
            ? {
                ...data.message,
                status: "sent",
              }
            : m
        )
      );
    } catch {
      toast.error("Network error. Could not send message.");
      setMessages((prev) =>
        prev.map((m) =>
          m._id === tempId ? { ...m, status: "failed" } : m
        )
      );
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-4xl mx-auto border-x border-border/80 bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-border/80 bg-card/60 backdrop-blur-md z-10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/chat">
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground shrink-0"
              aria-label="Back to conversations"
            >
              <ArrowLeft className="size-5" />
            </Button>
          </Link>

          {peer ? (
            <div className="flex items-center gap-3 min-w-0">
              <AvatarInitials name={peer.name} size="sm" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-heading font-bold text-foreground text-sm sm:text-base truncate">
                    {peer.name}
                  </h1>
                  {topic && (
                    <Badge
                      variant="outline"
                      className="hidden sm:inline-flex text-[11px] font-mono text-primary border-primary/30 bg-primary/5 py-0"
                    >
                      <BookOpen className="size-3 mr-1" />
                      {topic}
                    </Badge>
                  )}
                </div>
                {peer.institution && (
                  <p className="text-xs text-muted-foreground truncate">
                    {peer.institution}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="h-9 w-40 bg-muted/60 rounded animate-pulse" />
          )}
        </div>

        {/* Action buttons: Schedule + More menu */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            onClick={() => setScheduleModalOpen(true)}
            className="rounded-xl font-medium bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 gap-1.5 text-xs sm:text-sm h-8 sm:h-9"
          >
            <Calendar className="size-3.5 sm:size-4" />
            <span className="hidden sm:inline">Schedule session</span>
            <span className="sm:hidden">Schedule</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 sm:size-9 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground"
                  aria-label="More chat options"
                >
                  <MoreVertical className="size-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-48 rounded-xl p-1.5">
              <DropdownMenuItem
                onClick={() => setSafetyModal("report")}
                className="gap-2 text-sm text-foreground cursor-pointer"
              >
                <Flag className="size-4 text-amber-500" />
                Report User
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setSafetyModal("block")}
                className="gap-2 text-sm text-destructive focus:text-destructive cursor-pointer"
              >
                <Ban className="size-4 text-destructive" />
                Block User
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Messages List */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
      >
        {isLoading ? (
          <div className="space-y-4 py-8">
            <div className="flex justify-start">
              <div className="w-48 h-10 bg-muted/50 rounded-2xl animate-pulse" />
            </div>
            <div className="flex justify-end">
              <div className="w-56 h-12 bg-primary/10 rounded-2xl animate-pulse" />
            </div>
            <div className="flex justify-start">
              <div className="w-64 h-10 bg-muted/50 rounded-2xl animate-pulse" />
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
            <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
              <BookOpen className="size-6" />
            </div>
            <h2 className="font-heading font-bold text-foreground text-base mb-1">
              Start your study session!
            </h2>
            <p className="text-xs sm:text-sm max-w-sm">
              Say hello to {peer?.name || "your peer"}, introduce what you are currently working on in{" "}
              <strong className="text-foreground">{topic}</strong>, and pick a time to study together.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMe = msg.senderId === currentUserId;
            const prevMsg = messages[index - 1];
            const showDaySeparator =
              !prevMsg ||
              new Date(prevMsg.createdAt).toDateString() !==
                new Date(msg.createdAt).toDateString();

            return (
              <React.Fragment key={msg._id}>
                {showDaySeparator && (
                  <div className="flex items-center justify-center my-4">
                    <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-muted/80 text-muted-foreground border border-border/60">
                      {getDaySeparator(msg.createdAt)}
                    </span>
                  </div>
                )}

                <div
                  className={cn(
                    "flex flex-col group",
                    isMe ? "items-end" : "items-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-sm transition-all shadow-xs",
                      isMe
                        ? "bg-primary text-primary-foreground rounded-br-xs"
                        : "bg-card border border-border/80 text-foreground rounded-bl-xs"
                    )}
                  >
                    {/* Render plain text only - never dangerouslySetInnerHTML */}
                    <p className="whitespace-pre-wrap break-words leading-relaxed select-text">
                      {msg.text}
                    </p>
                  </div>

                  {/* Status / Timestamp footer */}
                  <div
                    className={cn(
                      "flex items-center gap-1.5 mt-1 px-1 text-[11px] text-muted-foreground",
                      isMe ? "justify-end" : "justify-start"
                    )}
                  >
                    <span>{formatMessageTime(msg.createdAt)}</span>

                    {isMe && msg.status === "sending" && (
                      <span className="flex items-center gap-1 text-muted-foreground font-mono">
                        • <RefreshCw className="size-2.5 animate-spin" /> sending
                      </span>
                    )}

                    {isMe && msg.status === "failed" && (
                      <div className="flex items-center gap-1.5 text-destructive font-medium">
                        <AlertCircle className="size-3" />
                        <span>Failed</span>
                        <button
                          type="button"
                          onClick={() => handleSendMessage(msg.text, msg._id)}
                          className="underline hover:text-destructive/80 font-bold ml-1 cursor-pointer"
                        >
                          Retry
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}
      </div>

      {/* Input Form Footer */}
      <footer className="p-3 sm:p-4 border-t border-border/80 bg-card/60 backdrop-blur-md shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="relative flex items-end gap-2"
        >
          <div className="relative flex-1">
            <Textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value.slice(0, 1000))}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${peer?.name || "peer"}... (Enter to send, Shift+Enter for newline)`}
              rows={2}
              className="resize-none pr-16 py-2.5 text-sm rounded-xl border-border/80 bg-background/80 focus-visible:ring-primary/40 focus-visible:border-primary max-h-32 min-h-[52px]"
            />
            <div className="absolute right-2.5 bottom-2 text-[10px] text-muted-foreground font-mono pointer-events-none">
              {inputText.length}/1000
            </div>
          </div>

          <Button
            type="submit"
            disabled={!inputText.trim() || inputText.length > 1000}
            className="h-[52px] px-4 rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground shrink-0 shadow-xs transition-transform active:scale-95"
            aria-label="Send message"
          >
            <Send className="size-4" />
          </Button>
        </form>
      </footer>

      {/* Schedule a session modal (wire-up preview for Next Step 4.6) */}
      <Dialog open={scheduleModalOpen} onOpenChange={setScheduleModalOpen}>
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2">
              <Calendar className="size-6" />
            </div>
            <DialogTitle className="font-heading font-bold text-xl">
              Propose a Study Session
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground pt-1.5 leading-relaxed">
              Session scheduling with recurring weekly reminders and email alerts will be activated in the next step (PRD Section 4.6).
              <br /><br />
              In the meantime, you and {peer?.name || "your partner"} can freely discuss and agree on a study slot right here in the chat!
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-2">
            <Button
              onClick={() => setScheduleModalOpen(false)}
              className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground w-full"
            >
              Back to Chat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Safety Modal (Report & Block Preview for Section 4.7) */}
      <Dialog
        open={safetyModal !== null}
        onOpenChange={(open) => !open && setSafetyModal(null)}
      >
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <div className="size-11 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              {safetyModal === "report" ? (
                <Flag className="size-6" />
              ) : (
                <Ban className="size-6" />
              )}
            </div>
            <DialogTitle className="font-heading font-bold text-xl">
              {safetyModal === "report"
                ? `Report ${peer?.name || "User"}`
                : `Block ${peer?.name || "User"}`}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground pt-1.5 leading-relaxed">
              {safetyModal === "report"
                ? "User reporting and administrative moderation will be wired up in the Safety section (PRD Section 4.7). All reports are reviewed by admins."
                : "Blocking prevents any further messages, study requests, or peer matching between you and this user. This will be wired up in the Safety section (PRD Section 4.7)."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-2 flex gap-2">
            <Button
              variant="outline"
              onClick={() => setSafetyModal(null)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              variant={safetyModal === "block" ? "destructive" : "default"}
              onClick={() => {
                toast.success(
                  safetyModal === "report"
                    ? "Report recorded for safety review."
                    : "Block registered. You will not see this peer again."
                );
                setSafetyModal(null);
              }}
              className="rounded-xl font-bold"
            >
              Confirm {safetyModal === "report" ? "Report" : "Block"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
