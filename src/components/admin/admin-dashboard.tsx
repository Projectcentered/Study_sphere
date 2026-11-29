"use client";

import * as React from "react";
import {
  ShieldAlert,
  Users,
  Wrench,
  Search,
  CheckCircle2,
  Ban,
  Clock,
  Mail,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Bell,
} from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface AdminReport {
  _id: string;
  reason: string;
  details: string;
  status: "open" | "reviewed";
  createdAt: string;
  reviewedAt: string | null;
  reporter: { id: string; name: string; email: string };
  reportedUser: { id: string; name: string; email: string; status: string };
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "suspended";
  createdAt: string;
  statusUpdatedAt: string | null;
  statusUpdatedBy: string | null;
}

export function AdminDashboard() {
  const [activeTab, setActiveTab] = React.useState<"reports" | "users" | "tools">("reports");

  // Reports state
  const [reports, setReports] = React.useState<AdminReport[]>([]);
  const [reportFilter, setReportFilter] = React.useState<"open" | "reviewed" | "all">("open");
  const [reportsLoading, setReportsLoading] = React.useState(true);
  const [actionReportId, setActionReportId] = React.useState<string | null>(null);

  // Users state
  const [users, setUsers] = React.useState<AdminUser[]>([]);
  const [userSearch, setUserSearch] = React.useState("");
  const [usersLoading, setUsersLoading] = React.useState(true);
  const [suspendModalUser, setSuspendModalUser] = React.useState<AdminUser | null>(null);
  const [isSuspending, setIsSuspending] = React.useState(false);

  // Tools state
  const [remindersRunning, setRemindersRunning] = React.useState(false);
  const [reminderResult, setReminderResult] = React.useState<string | null>(null);

  // Load Reports
  const fetchReports = React.useCallback(async (statusFilter: string) => {
    try {
      const res = await fetch(`/api/admin/reports?status=${statusFilter}`);
      if (!res.ok) throw new Error("Failed to load reports");
      const data = await res.json();
      setReports(data.reports || []);
    } catch {
      toast.error("Could not load reports.");
    } finally {
      setReportsLoading(false);
    }
  }, []);

  // Load Users
  const fetchUsers = React.useCallback(async (q: string) => {
    try {
      const url = q ? `/api/admin/users?q=${encodeURIComponent(q)}` : "/api/admin/users";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load users");
      const data = await res.json();
      setUsers(data.users || []);
    } catch {
      toast.error("Could not load users.");
    } finally {
      setUsersLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let ignore = false;
    if (activeTab === "reports") {
      fetch(`/api/admin/reports?status=${reportFilter}`)
        .then((res) => res.json())
        .then((data) => {
          if (!ignore) {
            setReports(data.reports || []);
            setReportsLoading(false);
          }
        })
        .catch(() => {
          if (!ignore) setReportsLoading(false);
        });
    } else if (activeTab === "users") {
      const url = userSearch ? `/api/admin/users?q=${encodeURIComponent(userSearch)}` : "/api/admin/users";
      fetch(url)
        .then((res) => res.json())
        .then((data) => {
          if (!ignore) {
            setUsers(data.users || []);
            setUsersLoading(false);
          }
        })
        .catch(() => {
          if (!ignore) setUsersLoading(false);
        });
    }

    return () => {
      ignore = true;
    };
  }, [activeTab, reportFilter, userSearch]);

  const handleUpdateReportStatus = async (reportId: string, status: "open" | "reviewed") => {
    setActionReportId(reportId);
    try {
      const res = await fetch(`/api/admin/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update report status");
      toast.success(`Report marked as ${status}.`);
      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? { ...r, status } : r))
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setActionReportId(null);
    }
  };

  const handleToggleUserStatus = async () => {
    if (!suspendModalUser) return;
    const nextStatus = suspendModalUser.status === "active" ? "suspended" : "active";
    setIsSuspending(true);

    try {
      const res = await fetch(`/api/admin/users/${suspendModalUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update user status");

      toast.success(`User ${suspendModalUser.name} has been ${nextStatus}.`);
      setUsers((prev) =>
        prev.map((u) => (u.id === suspendModalUser.id ? { ...u, status: nextStatus } : u))
      );
      setSuspendModalUser(null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Status update failed");
    } finally {
      setIsSuspending(false);
    }
  };

  const handleRunReminders = async () => {
    setRemindersRunning(true);
    setReminderResult(null);
    try {
      const res = await fetch("/api/admin/run-reminders", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to execute reminders scan");

      toast.success(data.message || "Reminders scan finished.");
      setReminderResult(data.message || "Completed.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Execution failed");
    } finally {
      setRemindersRunning(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="size-11 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center ring-1 ring-amber-500/20">
          <ShieldAlert className="size-6" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground">
            Admin Panel
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Community moderation, user status management, and maintenance tools.
          </p>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as "reports" | "users" | "tools")}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-3 max-w-md mb-6 rounded-xl p-1 bg-muted/60">
          <TabsTrigger value="reports" className="rounded-lg gap-2 font-medium text-xs sm:text-sm">
            <AlertTriangle className="size-4 text-amber-500" />
            Reports
          </TabsTrigger>
          <TabsTrigger value="users" className="rounded-lg gap-2 font-medium text-xs sm:text-sm">
            <Users className="size-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="tools" className="rounded-lg gap-2 font-medium text-xs sm:text-sm">
            <Wrench className="size-4" />
            Tools
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: REPORTS */}
        <TabsContent value="reports" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button
                variant={reportFilter === "open" ? "default" : "outline"}
                size="sm"
                onClick={() => setReportFilter("open")}
                className="rounded-xl text-xs"
              >
                Open
              </Button>
              <Button
                variant={reportFilter === "reviewed" ? "default" : "outline"}
                size="sm"
                onClick={() => setReportFilter("reviewed")}
                className="rounded-xl text-xs"
              >
                Reviewed
              </Button>
              <Button
                variant={reportFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setReportFilter("all")}
                className="rounded-xl text-xs"
              >
                All
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => fetchReports(reportFilter)}
              className="rounded-xl text-xs gap-1.5"
            >
              <RefreshCw className="size-3.5" />
              Refresh
            </Button>
          </div>

          {reportsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-5 rounded-2xl border border-border bg-card/60 animate-pulse space-y-3">
                  <div className="h-4 w-40 bg-muted rounded" />
                  <div className="h-3 w-64 bg-muted/60 rounded" />
                </div>
              ))}
            </div>
          ) : reports.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No reports in this category"
              description={`There are currently no ${reportFilter} moderation reports.`}
            />
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <Card
                  key={report._id}
                  className="p-5 rounded-2xl border-border/80 bg-card space-y-4 shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Badge
                        variant={report.status === "open" ? "destructive" : "secondary"}
                        className="capitalize font-mono text-[10px]"
                      >
                        {report.status}
                      </Badge>
                      <span className="font-heading font-bold text-sm text-foreground">
                        Reason: {report.reason.replace(/_/g, " ")}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono flex items-center gap-1">
                      <Clock className="size-3" />
                      {new Date(report.createdAt).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-muted/30 p-3 rounded-xl border border-border/40">
                    <div>
                      <span className="text-muted-foreground block font-medium">Reported User:</span>
                      <span className="font-bold text-foreground text-sm">
                        {report.reportedUser.name}
                      </span>
                      <span className="text-muted-foreground block font-mono text-[11px]">
                        {report.reportedUser.email}
                      </span>
                      <span className="inline-block mt-1">
                        <Badge
                          variant="outline"
                          className={
                            report.reportedUser.status === "suspended"
                              ? "text-destructive border-destructive/40 text-[10px]"
                              : "text-emerald-500 border-emerald-500/40 text-[10px]"
                          }
                        >
                          {report.reportedUser.status}
                        </Badge>
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block font-medium">Reported By:</span>
                      <span className="font-bold text-foreground text-sm">
                        {report.reporter.name}
                      </span>
                      <span className="text-muted-foreground block font-mono text-[11px]">
                        {report.reporter.email}
                      </span>
                    </div>
                  </div>

                  {report.details && (
                    <div className="text-xs text-foreground/90 bg-card p-3 rounded-xl border border-border/60">
                      <span className="font-semibold block mb-0.5 text-muted-foreground">Details:</span>
                      <p className="whitespace-pre-wrap break-words">{report.details}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-border/40">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={actionReportId === report._id}
                      onClick={() =>
                        handleUpdateReportStatus(
                          report._id,
                          report.status === "open" ? "reviewed" : "open"
                        )
                      }
                      className="rounded-xl text-xs"
                    >
                      {report.status === "open" ? "Mark Reviewed" : "Reopen Report"}
                    </Button>

                    <Button
                      size="sm"
                      variant={report.reportedUser.status === "active" ? "destructive" : "secondary"}
                      onClick={() =>
                        setSuspendModalUser({
                          id: report.reportedUser.id,
                          name: report.reportedUser.name,
                          email: report.reportedUser.email,
                          role: "student",
                          status: report.reportedUser.status as "active" | "suspended",
                          createdAt: "",
                          statusUpdatedAt: null,
                          statusUpdatedBy: null,
                        })
                      }
                      className="rounded-xl text-xs font-bold gap-1"
                    >
                      <Ban className="size-3" />
                      {report.reportedUser.status === "active" ? "Suspend Account" : "Unsuspend"}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TAB 2: USERS */}
        <TabsContent value="users" className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name or email..."
                className="pl-9 rounded-xl text-sm"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => fetchUsers(userSearch)}
              className="rounded-xl text-xs"
            >
              Search
            </Button>
          </div>

          {usersLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-4 rounded-2xl border border-border bg-card/60 animate-pulse flex items-center justify-between">
                  <div className="h-4 w-40 bg-muted rounded" />
                  <div className="h-8 w-24 bg-muted rounded-xl" />
                </div>
              ))}
            </div>
          ) : users.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No users found"
              description="No user records matched your search query."
            />
          ) : (
            <div className="space-y-3">
              {users.map((user) => (
                <Card
                  key={user.id}
                  className="p-4 sm:p-5 rounded-2xl border-border/80 bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarInitials name={user.name} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="font-heading font-bold text-foreground text-sm sm:text-base truncate">
                          {user.name}
                        </h2>
                        <Badge
                          variant="outline"
                          className={
                            user.status === "suspended"
                              ? "text-destructive border-destructive/40 text-[10px]"
                              : "text-emerald-500 border-emerald-500/40 text-[10px]"
                          }
                        >
                          {user.status}
                        </Badge>
                        <Badge variant="secondary" className="text-[10px] font-mono">
                          {user.role}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground font-mono truncate flex items-center gap-1.5 mt-0.5">
                        <Mail className="size-3" />
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Button
                      size="sm"
                      variant={user.status === "active" ? "destructive" : "default"}
                      onClick={() => setSuspendModalUser(user)}
                      className="rounded-xl text-xs font-bold gap-1.5"
                    >
                      <Ban className="size-3.5" />
                      {user.status === "active" ? "Suspend" : "Unsuspend"}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TAB 3: TOOLS */}
        <TabsContent value="tools" className="space-y-4">
          <Card className="p-6 rounded-2xl border-border/80 bg-card space-y-4 max-w-xl">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Bell className="size-5" />
              </div>
              <div>
                <h2 className="font-heading font-bold text-lg text-foreground">
                  Session Reminder Dispatcher
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Scan upcoming confirmed study sessions and process email alerts.
                </p>
              </div>
            </div>

            <p className="text-sm text-foreground/80 leading-relaxed">
              Manually triggers the background reminder scanner. Inspects confirmed weekly study schedules scheduled in the upcoming 24-hour window and flags reminders as dispatched.
            </p>

            <div className="pt-2">
              <Button
                onClick={handleRunReminders}
                disabled={remindersRunning}
                className="rounded-xl font-bold bg-primary hover:bg-primary-hover text-primary-foreground gap-2"
              >
                {remindersRunning ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <RefreshCw className="size-4" />
                )}
                Run reminders now
              </Button>
            </div>

            {reminderResult && (
              <div className="p-3 rounded-xl bg-muted/40 border border-border/60 text-xs text-foreground font-mono">
                {reminderResult}
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      {/* Suspend Confirmation Dialog */}
      <Dialog
        open={suspendModalUser !== null}
        onOpenChange={(open) => !open && setSuspendModalUser(null)}
      >
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <div className="size-11 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              <Ban className="size-6" />
            </div>
            <DialogTitle className="font-heading font-bold text-xl">
              {suspendModalUser?.status === "active"
                ? `Suspend ${suspendModalUser?.name}?`
                : `Unsuspend ${suspendModalUser?.name}?`}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground pt-1.5 leading-relaxed">
              {suspendModalUser?.status === "active" ? (
                <>
                  Suspending this user will immediately terminate all their active sessions and block them from signing in or accessing any StudySphere APIs.
                </>
              ) : (
                <>
                  Unsuspending this user will restore their account access and allow them to sign in to StudySphere again.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="pt-3 gap-2">
            <Button
              variant="outline"
              disabled={isSuspending}
              onClick={() => setSuspendModalUser(null)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              variant={suspendModalUser?.status === "active" ? "destructive" : "default"}
              disabled={isSuspending}
              onClick={handleToggleUserStatus}
              className="rounded-xl font-bold gap-1.5"
            >
              {isSuspending && <Loader2 className="size-4 animate-spin" />}
              Confirm {suspendModalUser?.status === "active" ? "Suspension" : "Unsuspension"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
