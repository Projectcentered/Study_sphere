"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MoreVertical, Flag, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ReportDialog } from "./report-dialog";
import { BlockDialog } from "./block-dialog";

interface PeerActionMenuProps {
  targetUser: {
    id: string;
    name: string;
  };
}

export function PeerActionMenu({ targetUser }: PeerActionMenuProps) {
  const router = useRouter();
  const [reportOpen, setReportOpen] = React.useState(false);
  const [blockOpen, setBlockOpen] = React.useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl size-9 text-muted-foreground hover:text-foreground"
              aria-label="More user options"
            >
              <MoreVertical className="size-4" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-44 rounded-xl p-1.5">
          <DropdownMenuItem
            onClick={() => setReportOpen(true)}
            className="gap-2 text-sm cursor-pointer"
          >
            <Flag className="size-4 text-amber-500" />
            Report Profile
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setBlockOpen(true)}
            className="gap-2 text-sm text-destructive focus:text-destructive cursor-pointer"
          >
            <Ban className="size-4 text-destructive" />
            Block User
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ReportDialog
        targetUser={targetUser}
        open={reportOpen}
        onOpenChange={setReportOpen}
      />
      <BlockDialog
        targetUser={targetUser}
        open={blockOpen}
        onOpenChange={setBlockOpen}
        onBlocked={() => {
          router.push("/peers");
        }}
      />
    </>
  );
}
