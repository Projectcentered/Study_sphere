"use client";

import * as React from "react";
import {
  Users,
  Calendar,
  MessageSquare,
  BookOpen,
  ShieldCheck,
  Zap,
  CheckCircle,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageContainer } from "@/components/shared/page-container";
import { SectionHeading } from "@/components/shared/section-heading";
import { MatchBadge } from "@/components/shared/match-badge";
import { TopicChip } from "@/components/shared/topic-chip";
import { LevelPill } from "@/components/shared/level-pill";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import {
  CardSkeleton,
  ListItemSkeleton,
} from "@/components/shared/loading-skeleton";
import {
  MotionStagger,
  MotionStaggerItem,
  MotionCardHover,
} from "@/components/shared/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/theme-toggle";

export default function DesignSystemPage() {
  const [switchState, setSwitchState] = React.useState(true);
  const [selectedTopic, setSelectedTopic] = React.useState<string>("DSA");

  return (
    <main className="min-h-screen py-10">
      <PageContainer>
        {/* Page Hero Header */}
        <section className="relative rounded-3xl p-8 sm:p-12 mb-12 border border-border/80 bg-card gradient-mesh overflow-hidden shadow-sm">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="border-primary/40 text-primary">
                Design System Review
              </Badge>
              <span className="text-xs text-muted-foreground font-mono">
                StudySphere v2.1
              </span>
            </div>
            <h1 className="text-hero text-foreground">
              StudySphere <span className="text-primary">Design Tokens</span>
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
              Modern, bold, high-contrast, fast foundation tailored for Indian college learners and academic evaluators.
              Dark-first with warm orange (#F55B29) accent and high-contrast light mode.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <ThemeToggle className="border border-border/80" />
              <Button
                onClick={() =>
                  toast.success("Sonner toast works seamlessly!", {
                    description: "High-contrast alert with warm accent styling.",
                  })
                }
              >
                Test Toast Notification
              </Button>
            </div>
          </div>
        </section>

        {/* 1. Color Palette & WCAG Contrast Verification */}
        <section className="mb-16">
          <SectionHeading
            title="1. Color Tokens & Contrast Ratios"
            subtitle="Verified against WCAG 2.1 AA (minimum 4.5:1 for body text, 3:1 for large UI)."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
              <div className="h-14 rounded-xl bg-primary flex items-center justify-center font-bold text-[#111111]">
                #F55B29 (Primary)
              </div>
              <p className="text-sm font-semibold">Primary Orange</p>
              <p className="text-xs text-muted-foreground">
                Hover: #FF7043 · Text: #111111 (Contrast 5.8:1 ✓)
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
              <div className="h-14 rounded-xl bg-[#0E0E10] border border-[#2A2A31] flex items-center justify-center font-bold text-[#F5F5F7]">
                #0E0E10
              </div>
              <p className="text-sm font-semibold">Dark Background</p>
              <p className="text-xs text-muted-foreground">
                Text #F5F5F7 on #0E0E10 (Contrast 18.5:1 ✓)
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
              <div className="h-14 rounded-xl bg-[#17171A] border border-[#2A2A31] flex items-center justify-center font-bold text-[#A1A1AA]">
                #17171A / #A1A1AA
              </div>
              <p className="text-sm font-semibold">Dark Card & Muted Text</p>
              <p className="text-xs text-muted-foreground">
                Muted text on card (Contrast 5.6:1 ✓)
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
              <div className="h-14 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-center font-bold text-[#18181B]">
                #FAFAFA / #18181B
              </div>
              <p className="text-sm font-semibold">Light Mode Surface</p>
              <p className="text-xs text-muted-foreground">
                Text #18181B on #FAFAFA (Contrast 17.5:1 ✓)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center gap-3">
              <CheckCircle className="size-5 text-emerald-500 shrink-0" />
              <div>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  Success #22C55E
                </p>
                <p className="text-xs text-muted-foreground">Used for verified & great match</p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-center gap-3">
              <AlertCircle className="size-5 text-amber-500 shrink-0" />
              <div>
                <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                  Warning #F59E0B
                </p>
                <p className="text-xs text-muted-foreground">Used for reminders & fair match</p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 flex items-center gap-3">
              <AlertCircle className="size-5 text-red-500 shrink-0" />
              <div>
                <p className="text-sm font-bold text-red-600 dark:text-red-400">
                  Danger #EF4444
                </p>
                <p className="text-xs text-muted-foreground">Used for reports, blocks & errors</p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Typography Scale */}
        <section className="mb-16">
          <SectionHeading
            title="2. Typography (Space Grotesk + Inter)"
            subtitle="Space Grotesk 700 bold for tight headings; Inter for highly readable body copy."
          />
          <Card className="rounded-2xl divide-y divide-border/70 p-0 overflow-hidden">
            <div className="p-6">
              <span className="text-xs text-muted-foreground font-mono block mb-1">
                Fluid Hero Heading (clamp 2.25rem to 4.5rem)
              </span>
              <p className="text-hero text-foreground">Find Your Study Partner</p>
            </div>
            <div className="p-6">
              <span className="text-xs text-muted-foreground font-mono block mb-1">
                H1 (32px / 2rem font-bold)
              </span>
              <h1 className="text-3xl font-heading font-bold text-foreground">
                Connect by topic, level, and schedule
              </h1>
            </div>
            <div className="p-6">
              <span className="text-xs text-muted-foreground font-mono block mb-1">
                H2 (24px / 1.5rem font-bold)
              </span>
              <h2 className="text-2xl font-heading font-bold text-foreground">
                Study Match Scoring Algorithm (0-100)
              </h2>
            </div>
            <div className="p-6">
              <span className="text-xs text-muted-foreground font-mono block mb-1">
                Body & Muted Text (Inter 15px/16px)
              </span>
              <p className="text-base text-foreground leading-relaxed">
                College students often study alone because general group chats are noisy and unorganized.
                StudySphere pairs learners working on the same skill at the same stage.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Secondary descriptive text with generous line-height for effortless reading on desktop and mobile.
              </p>
            </div>
          </Card>
        </section>

        {/* 3. MatchBadges, LevelPills & TopicChips */}
        <section className="mb-16">
          <SectionHeading
            title="3. Study Match Badges & Skill Metadata"
            subtitle="Every badge uses an icon, color, and text label so color is never the only signal."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Match badges */}
            <Card className="p-6 rounded-2xl space-y-4">
              <h3 className="font-heading text-lg font-bold">Match Score Tiers</h3>
              <p className="text-sm text-muted-foreground">
                Computed rule-based score (0-100) categorized into 4 accessible buckets:
              </p>
              <div className="flex flex-wrap gap-3">
                <MatchBadge bucket="Great Match" score={92} />
                <MatchBadge bucket="Good Match" score={74} />
                <MatchBadge bucket="Fair Match" score={51} />
                <MatchBadge bucket="Low Match" score={32} />
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <MatchBadge bucket="Great Match" size="sm" />
                <MatchBadge bucket="Good Match" size="sm" />
                <MatchBadge bucket="Fair Match" size="sm" />
                <MatchBadge bucket="Low Match" size="sm" />
              </div>
            </Card>

            {/* Level pills and topics */}
            <Card className="p-6 rounded-2xl space-y-4">
              <h3 className="font-heading text-lg font-bold">Skill Levels & Topic Chips</h3>
              <p className="text-sm text-muted-foreground">
                Structured tags for student skills, study duration, and difficulty tiers:
              </p>
              <div className="flex flex-wrap gap-2.5">
                <LevelPill level="beginner" />
                <LevelPill level="intermediate" />
                <LevelPill level="advanced" />
              </div>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <TopicChip
                  topic="JavaScript"
                  level="intermediate"
                  daysStudying={45}
                />
                <TopicChip
                  topic="Python"
                  level="beginner"
                  daysStudying={12}
                />
                <TopicChip
                  topic="DSA"
                  level="advanced"
                  daysStudying={90}
                />
                <TopicChip
                  topic="Web Development"
                  onRemove={() => toast.info("Removed topic")}
                />
              </div>
            </Card>
          </div>
        </section>

        {/* 4. Avatars & Stat Cards */}
        <section className="mb-16">
          <SectionHeading
            title="4. Avatars & Stat Cards"
            subtitle="Student initials avatar with consistent accent styling and responsive dashboard metrics."
          />
          <div className="space-y-6">
            <Card className="p-6 rounded-2xl">
              <h3 className="font-heading text-base font-bold mb-4">Avatar Initials Scale</h3>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <AvatarInitials name="Aarav Sharma" size="sm" />
                  <span className="text-xs text-muted-foreground">sm (32px)</span>
                </div>
                <div className="flex items-center gap-2">
                  <AvatarInitials name="Priya Patel" size="md" />
                  <span className="text-xs text-muted-foreground">md (44px tap target)</span>
                </div>
                <div className="flex items-center gap-2">
                  <AvatarInitials name="Rohan Gupta" size="lg" />
                  <span className="text-xs text-muted-foreground">lg (56px)</span>
                </div>
                <div className="flex items-center gap-2">
                  <AvatarInitials name="Sneha Reddy" size="xl" />
                  <span className="text-xs text-muted-foreground">xl (80px profile)</span>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Active Study Peers"
                value="28"
                icon={Users}
                description="Within your skill topics"
                trend={{ value: "+12% this week", isPositive: true }}
              />
              <StatCard
                label="Sessions This Week"
                value="4"
                icon={Calendar}
                description="2 repeat weekly sessions"
                trend={{ value: "On track", isPositive: true }}
              />
              <StatCard
                label="Accepted Requests"
                value="85%"
                icon={CheckCircle}
                description="High peer responsiveness"
                trend={{ value: "+5% avg", isPositive: true }}
              />
              <StatCard
                label="Chat Discussions"
                value="14"
                icon={MessageSquare}
                description="Active peer channels"
              />
            </div>
          </div>
        </section>

        {/* 5. Interactive shadcn UI Components */}
        <section className="mb-16">
          <SectionHeading
            title="5. shadcn Form & Interactive Controls"
            subtitle="All controls feature visible focus rings, soft borders, and >= 44px mobile tap targets."
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Form inputs */}
            <Card className="p-6 rounded-2xl space-y-4">
              <h3 className="font-heading text-lg font-bold">Inputs & Select</h3>

              <div className="space-y-2">
                <Label htmlFor="institution">Institution / College</Label>
                <Input
                  id="institution"
                  placeholder="e.g. Delhi Technological University"
                  className="min-h-[44px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="topic-select">Select Focus Skill</Label>
                <Select
                  value={selectedTopic}
                  onValueChange={(val: string | null) => {
                    if (val) setSelectedTopic(val);
                  }}
                >
                  <SelectTrigger id="topic-select" className="w-full min-h-[44px]">
                    <SelectValue placeholder="Choose topic" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="JavaScript">JavaScript</SelectItem>
                    <SelectItem value="Python">Python</SelectItem>
                    <SelectItem value="DSA">Data Structures & Algorithms</SelectItem>
                    <SelectItem value="WebDev">Web Development</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Short Bio (max 300 chars)</Label>
                <Textarea
                  id="bio"
                  rows={3}
                  placeholder="Tell peers what you are currently building or learning..."
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="space-y-0.5">
                  <Label htmlFor="weekly-repeat">Repeat weekly session</Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically reserve this time every week
                  </p>
                </div>
                <Switch
                  id="weekly-repeat"
                  checked={switchState}
                  onCheckedChange={setSwitchState}
                />
              </div>

              <div className="space-y-1 pt-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Profile Completion</span>
                  <span>75%</span>
                </div>
                <Progress value={75} className="h-2" />
              </div>
            </Card>

            {/* Buttons & Dialogs */}
            <Card className="p-6 rounded-2xl space-y-5">
              <h3 className="font-heading text-lg font-bold">Buttons & Modals</h3>
              <p className="text-sm text-muted-foreground">
                Warm orange hover glow, active 0.98 scale, and full a11y focus rings:
              </p>

              <div className="flex flex-wrap gap-3">
                <Button className="primary-glow">Primary Orange</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Dialog>
                  <DialogTrigger
                    render={
                      <Button variant="outline" className="min-h-[44px]">
                        Open Study Request Dialog
                      </Button>
                    }
                  />
                  <DialogContent className="sm:max-w-md rounded-2xl">
                    <DialogHeader>
                      <DialogTitle className="font-heading">Send Study Request</DialogTitle>
                      <DialogDescription>
                        Send a message to your potential study partner. Once accepted, chat will unlock.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                      <Label htmlFor="request-message">Introduction Message</Label>
                      <Textarea
                        id="request-message"
                        placeholder="Hi! I saw you are learning DSA. Want to practice graph problems together this weekend?"
                        rows={3}
                      />
                    </div>
                    <DialogFooter>
                      <Button
                        onClick={() => toast.success("Study request sent successfully!")}
                      >
                        Send Request
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button variant="ghost" size="icon" aria-label="Quick info tooltip">
                        <HelpCircle className="size-5 text-muted-foreground" />
                      </Button>
                    }
                  />
                  <TooltipContent>
                    <p>Study Match algorithm compares topic, level, availability & goals.</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              {/* Tabs */}
              <div className="pt-2">
                <Tabs defaultValue="peers">
                  <TabsList className="grid grid-cols-2 w-full">
                    <TabsTrigger value="peers">All Peers</TabsTrigger>
                    <TabsTrigger value="requests">Pending (3)</TabsTrigger>
                  </TabsList>
                  <TabsContent value="peers" className="pt-3 text-xs text-muted-foreground">
                    Listing matching profiles with shared skill topics.
                  </TabsContent>
                  <TabsContent value="requests" className="pt-3 text-xs text-muted-foreground">
                    Study requests awaiting your response.
                  </TabsContent>
                </Tabs>
              </div>
            </Card>
          </div>
        </section>

        {/* 6. Motion Animations Showcase */}
        <section className="mb-16">
          <SectionHeading
            title="6. Motion & Staggered Animations"
            subtitle="Fade-up transitions, card hover lift of 2px, button press scale 0.98. Under 300ms, respecting prefers-reduced-motion."
          />
          <MotionStagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MotionStaggerItem>
              <MotionCardHover>
                <Card className="rounded-2xl p-6 h-full border border-border/80 bg-card">
                  <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                    <Zap className="size-5" />
                  </div>
                  <h3 className="font-heading text-lg font-bold mb-2">Card Hover Lift</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Hover this card to observe the smooth 2px lift and subtle elevation.
                  </p>
                </Card>
              </MotionCardHover>
            </MotionStaggerItem>

            <MotionStaggerItem>
              <MotionCardHover>
                <Card className="rounded-2xl p-6 h-full border border-border/80 bg-card">
                  <div className="size-11 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                    <ShieldCheck className="size-5" />
                  </div>
                  <h3 className="font-heading text-lg font-bold mb-2">Safety & DPDP Ready</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    18+ self-declared gate, instant report & block features, no data sold.
                  </p>
                </Card>
              </MotionCardHover>
            </MotionStaggerItem>

            <MotionStaggerItem>
              <MotionCardHover>
                <Card className="rounded-2xl p-6 h-full border border-border/80 bg-card">
                  <div className="size-11 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
                    <BookOpen className="size-5" />
                  </div>
                  <h3 className="font-heading text-lg font-bold mb-2">Zero Distractions</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Dedicated learning space without algorithmic infinite feeds.
                  </p>
                </Card>
              </MotionCardHover>
            </MotionStaggerItem>
          </MotionStagger>
        </section>

        {/* 7. Empty State & Loading Skeletons */}
        <section className="mb-16">
          <SectionHeading
            title="7. Empty State & Loading Skeletons"
            subtitle="Polished fallback states when loading peers or when no matches are found."
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <EmptyState
              icon={Users}
              title="No Study Partners Found"
              text="We couldn't find any peer matching all selected filters. Try broadening your availability or adding more skills."
              action={
                <Button variant="outline" className="min-h-[44px]">
                  Reset Filter Preferences
                </Button>
              }
            />

            <div className="space-y-4">
              <p className="text-xs text-muted-foreground font-mono">
                Loading Skeleton Variants
              </p>
              <ListItemSkeleton />
              <CardSkeleton />
            </div>
          </div>
        </section>
      </PageContainer>
    </main>
  );
}
