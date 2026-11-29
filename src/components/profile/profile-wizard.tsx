"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  BookOpen,
  Calendar,
  UserCheck,
  Plus,
  Trash2,
  Clock,
  ArrowRight,
  ArrowLeft,
  Check,
  Sparkles,
} from "lucide-react";
import { TOPICS, LEVELS, DAYS, SLOTS, GOALS } from "@/lib/constants";
import { profileInputSchema } from "@/lib/schemas";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { AvatarInitials } from "@/components/shared/avatar-initials";
import { TopicChip } from "@/components/shared/topic-chip";
import { LevelPill } from "@/components/shared/level-pill";
import type { Topic, Level, Day, Slot, Goal, TopicItem, AvailabilitySlot, Profile } from "@/types";

interface ProfileWizardProps {
  mode?: "onboarding" | "edit";
  initialProfile?: Partial<Profile> | null;
  user?: {
    id?: string;
    name?: string;
    email?: string;
  };
}

export function ProfileWizard({
  mode = "onboarding",
  initialProfile,
  user,
}: ProfileWizardProps) {
  const router = useRouter();
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  // Helper to format date for input
  const formatDateForInput = (val?: Date | string | number) => {
    if (!val) return new Date().toISOString().split("T")[0];
    if (typeof val === "number") {
      const d = new Date();
      d.setDate(d.getDate() - val);
      return d.toISOString().split("T")[0];
    }
    const d = new Date(val);
    return isNaN(d.getTime())
      ? new Date().toISOString().split("T")[0]
      : d.toISOString().split("T")[0];
  };

  // Form State
  const [institution, setInstitution] = React.useState(
    initialProfile?.institution || ""
  );

  const [topics, setTopics] = React.useState<TopicItem[]>(() => {
    if (initialProfile?.topics && initialProfile.topics.length > 0) {
      return initialProfile.topics.map((t) => ({
        topic: t.topic as Topic,
        level: t.level as Level,
        studyingSince: formatDateForInput(t.studyingSince),
      }));
    }
    return [
      {
        topic: "JavaScript",
        level: "beginner",
        studyingSince: formatDateForInput(new Date()),
      },
    ];
  });

  const [availability, setAvailability] = React.useState<AvailabilitySlot[]>(
    () => (initialProfile?.availability as AvailabilitySlot[]) || []
  );

  const [goal, setGoal] = React.useState<Goal>(
    () => (initialProfile?.goal as Goal) || "skill"
  );

  const [bio, setBio] = React.useState(initialProfile?.bio || "");

  // Calculate days studying from date string
  const calculateDays = (dateStr: string | number | Date) => {
    if (typeof dateStr === "number") return dateStr;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return 0;
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
  };

  // Step 1: Topic handlers
  const handleAddTopic = () => {
    if (topics.length >= 5) {
      toast.error("You can add up to 5 topics.");
      return;
    }
    // Find first unused topic if possible
    const unused = TOPICS.find((t) => !topics.some((item) => item.topic === t));
    setTopics((prev) => [
      ...prev,
      {
        topic: (unused || "Python") as Topic,
        level: "beginner",
        studyingSince: formatDateForInput(new Date()),
      },
    ]);
  };

  const handleRemoveTopic = (index: number) => {
    if (topics.length <= 1) {
      toast.error("At least one topic is required.");
      return;
    }
    setTopics((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateTopic = (
    index: number,
    field: keyof TopicItem,
    val: string
  ) => {
    setTopics((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: val };
      return updated;
    });
  };

  // Step 2: Availability slot toggle
  const toggleSlot = (day: Day, slot: Slot) => {
    setAvailability((prev) => {
      const exists = prev.some((a) => a.day === day && a.slot === slot);
      if (exists) {
        return prev.filter((a) => !(a.day === day && a.slot === slot));
      } else {
        return [...prev, { day, slot }];
      }
    });
  };

  const isSlotSelected = (day: Day, slot: Slot) => {
    return availability.some((a) => a.day === day && a.slot === slot);
  };

  // Validation per step
  const validateStep = (currentStep: number) => {
    setErrors({});
    if (currentStep === 1) {
      if (topics.length === 0) {
        setErrors({ topics: "Select at least 1 topic to study." });
        return false;
      }
      return true;
    }
    if (currentStep === 2) {
      if (availability.length === 0) {
        setErrors({ availability: "Select at least 1 availability time slot." });
        return false;
      }
      return true;
    }
    if (currentStep === 3) {
      if (!goal) {
        setErrors({ goal: "Please choose your primary study goal." });
        return false;
      }
      if (bio.length > 300) {
        setErrors({ bio: "Bio cannot exceed 300 characters." });
        return false;
      }
      return true;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      if (step < 3) {
        setStep((s) => (s + 1) as 2 | 3);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => (s - 1) as 1 | 2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Final Submission
  const handleSubmit = async () => {
    if (!validateStep(3)) return;

    setSubmitting(true);
    try {
      const payload = {
        institution: institution.trim(),
        topics,
        availability,
        goal,
        bio: bio.trim(),
      };

      // Client-side schema check
      const parsed = profileInputSchema.safeParse(payload);
      if (!parsed.success) {
        const firstError = parsed.error.issues[0]?.message || "Validation error";
        toast.error(firstError);
        setSubmitting(false);
        return;
      }

      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to save profile.");
        setSubmitting(false);
        return;
      }

      toast.success(
        mode === "onboarding"
          ? "Profile created! Welcome to StudySphere."
          : "Profile updated successfully!"
      );

      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const progressPercent = step === 1 ? 33 : step === 2 ? 66 : 100;
  const displayName = user?.name || "Student";

  return (
    <div className="w-full">
      {/* Step Header & Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-primary">
              Step {step} of 3
            </span>
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-foreground">
              {step === 1 && "What are you studying?"}
              {step === 2 && "When are you free?"}
              {step === 3 && "Your study goal & bio"}
            </h1>
          </div>
          <Badge variant="outline" className="font-mono text-xs hidden sm:inline-flex">
            {progressPercent}% Complete
          </Badge>
        </div>

        {/* Custom Accessible Progress Bar */}
        <div className="w-full bg-muted/80 rounded-full h-2 overflow-hidden border border-border/40">
          <div
            className="bg-primary h-full transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Steps */}
        <div className="lg:col-span-7 space-y-6">
          {/* STEP 1: TOPICS */}
          {step === 1 && (
            <Card className="rounded-2xl border-border/60 bg-card p-6 shadow-sm">
              <CardHeader className="p-0 mb-6">
                <CardTitle className="font-heading font-semibold text-lg flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Select your study topics
                </CardTitle>
                <CardDescription>
                  Choose 1 to 5 topics. Tell us how long you have been learning them to find matching peers.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-0 space-y-5">
                {errors.topics && (
                  <p className="text-sm font-medium text-destructive">{errors.topics}</p>
                )}

                {topics.map((t, idx) => {
                  const daysStudying = calculateDays(t.studyingSince);
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-border/60 bg-muted/30 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-semibold text-primary">
                          Topic #{idx + 1}
                        </span>
                        {topics.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveTopic(idx)}
                            className="h-8 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            aria-label={`Remove topic ${idx + 1}`}
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Remove
                          </Button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Topic select */}
                        <div className="space-y-1.5">
                          <Label htmlFor={`topic-${idx}`} className="text-xs font-medium">
                            Topic
                          </Label>
                          <select
                            id={`topic-${idx}`}
                            value={t.topic}
                            onChange={(e) => handleUpdateTopic(idx, "topic", e.target.value)}
                            className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm font-sans focus:outline-none focus:ring-2 focus:ring-primary"
                          >
                            {TOPICS.map((topicName) => (
                              <option key={topicName} value={topicName}>
                                {topicName}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Level select */}
                        <div className="space-y-1.5">
                          <Label htmlFor={`level-${idx}`} className="text-xs font-medium">
                            Your Level
                          </Label>
                          <select
                            id={`level-${idx}`}
                            value={t.level}
                            onChange={(e) => handleUpdateTopic(idx, "level", e.target.value)}
                            className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm font-sans focus:outline-none focus:ring-2 focus:ring-primary capitalize"
                          >
                            {LEVELS.map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Date Started Studying */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label htmlFor={`date-${idx}`} className="text-xs font-medium">
                            When did you start studying this topic?
                          </Label>
                          <span className="text-xs text-primary font-mono font-medium flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {daysStudying === 0 ? "Started today" : `${daysStudying} days studying`}
                          </span>
                        </div>
                        <Input
                          id={`date-${idx}`}
                          type="date"
                          max={new Date().toISOString().split("T")[0]}
                          value={typeof t.studyingSince === "string" ? t.studyingSince : formatDateForInput(t.studyingSince)}
                          onChange={(e) => handleUpdateTopic(idx, "studyingSince", e.target.value)}
                          className="h-10 text-sm bg-background font-mono"
                        />
                      </div>
                    </div>
                  );
                })}

                {topics.length < 5 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddTopic}
                    className="w-full h-11 border-dashed border-border/80 hover:border-primary text-sm font-medium"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add another topic ({topics.length}/5)
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* STEP 2: AVAILABILITY */}
          {step === 2 && (
            <Card className="rounded-2xl border-border/60 bg-card p-6 shadow-sm">
              <CardHeader className="p-0 mb-6">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-heading font-semibold text-lg flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Weekly Availability Grid
                  </CardTitle>
                  <Badge variant="secondary" className="font-mono text-xs">
                    {availability.length} slots selected
                  </Badge>
                </div>
                <CardDescription>
                  Tap the times you are free to study each week. We match you with peers who share at least one slot.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-0 space-y-4">
                {errors.availability && (
                  <p className="text-sm font-medium text-destructive">{errors.availability}</p>
                )}

                <div className="overflow-x-auto pb-2">
                  <table className="w-full border-collapse min-w-[420px]">
                    <thead>
                      <tr>
                        <th className="p-2 text-left text-xs font-mono text-muted-foreground uppercase">
                          Slot
                        </th>
                        {DAYS.map((d) => (
                          <th
                            key={d}
                            className="p-2 text-center text-xs font-mono font-bold uppercase text-foreground"
                          >
                            {d}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {SLOTS.map((slot) => (
                        <tr key={slot} className="border-t border-border/40">
                          <td className="p-2 text-xs font-medium text-muted-foreground capitalize">
                            {slot}
                          </td>
                          {DAYS.map((day) => {
                            const selected = isSlotSelected(day, slot);
                            return (
                              <td key={`${day}-${slot}`} className="p-1.5 text-center">
                                <button
                                  type="button"
                                  onClick={() => toggleSlot(day, slot)}
                                  className={`w-full min-h-[44px] rounded-lg text-xs font-mono transition-all flex items-center justify-center border ${
                                    selected
                                      ? "bg-primary text-primary-foreground border-primary font-bold shadow-sm"
                                      : "bg-muted/40 hover:bg-muted text-muted-foreground border-transparent"
                                  }`}
                                  aria-pressed={selected}
                                  aria-label={`${day} ${slot}`}
                                >
                                  {selected ? <Check className="w-4 h-4" /> : "—"}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between text-xs text-muted-foreground pt-2">
                  <span>Tip: Morning (8am–12pm), Afternoon (12pm–5pm), Evening (5pm–9pm), Night (9pm+)</span>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="p-0 h-auto text-xs text-primary"
                    onClick={() => {
                      // Fast toggle evening slots for weekdays
                      const weekdays: Day[] = ["mon", "tue", "wed", "thu", "fri"];
                      weekdays.forEach((day) => {
                        if (!isSlotSelected(day, "evening")) {
                          toggleSlot(day, "evening");
                        }
                      });
                    }}
                  >
                    Select Weekday Evenings
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* STEP 3: GOAL & BIO */}
          {step === 3 && (
            <Card className="rounded-2xl border-border/60 bg-card p-6 shadow-sm">
              <CardHeader className="p-0 mb-6">
                <CardTitle className="font-heading font-semibold text-lg flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-primary" />
                  Your Study Goal & Bio
                </CardTitle>
                <CardDescription>
                  Help peers understand what you are working towards and what you bring to study sessions.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-0 space-y-5">
                {/* Institution (optional) */}
                <div className="space-y-1.5">
                  <Label htmlFor="institution" className="text-xs font-medium">
                    College / Institution (Optional)
                  </Label>
                  <Input
                    id="institution"
                    placeholder="e.g. IIT Delhi, BITS Pilani, Delhi University"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    className="h-10 text-sm bg-background"
                    maxLength={100}
                  />
                </div>

                {/* Study Goal */}
                <div className="space-y-1.5">
                  <Label htmlFor="goal" className="text-xs font-medium">
                    What is your primary study goal?
                  </Label>
                  <select
                    id="goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value as Goal)}
                    className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm font-sans focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {GOALS.map((g) => (
                      <option key={g} value={g}>
                        {g === "skill" && "Learn a skill"}
                        {g === "exam" && "Prepare for an exam"}
                        {g === "college_subject" && "A college subject"}
                        {g === "other" && "Other"}
                      </option>
                    ))}
                  </select>
                  {errors.goal && <p className="text-xs text-destructive">{errors.goal}</p>}
                </div>

                {/* Bio with counter */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="bio" className="text-xs font-medium">
                      Short Bio (max 300 characters)
                    </Label>
                    <span
                      className={`text-xs font-mono ${
                        bio.length > 300 ? "text-destructive font-bold" : "text-muted-foreground"
                      }`}
                    >
                      {bio.length} / 300
                    </span>
                  </div>
                  <Textarea
                    id="bio"
                    placeholder="Tell peers what you are building, how often you want to meet, or your study vibe..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="min-h-[110px] text-sm bg-background resize-none leading-relaxed"
                    maxLength={300}
                  />
                  {errors.bio && <p className="text-xs text-destructive">{errors.bio}</p>}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4">
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={submitting}
                className="h-11 px-6 rounded-xl border-border"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <Button
                type="button"
                onClick={handleNext}
                className="h-11 px-7 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-semibold"
              >
                Next Step
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="h-11 px-8 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-semibold shadow-sm"
              >
                {submitting
                  ? "Saving..."
                  : mode === "onboarding"
                  ? "Complete Profile"
                  : "Save Changes"}
                <Check className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </div>

        {/* Right Column: Live Preview Card */}
        <div className="lg:col-span-5 sticky top-24">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono uppercase text-muted-foreground font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              Live Peer Card Preview
            </span>
            <Badge variant="outline" className="text-xs border-primary/30 text-primary">
              Preview
            </Badge>
          </div>

          <Card className="rounded-2xl border-border bg-card p-6 shadow-md transition-all">
            <CardContent className="p-0 space-y-5">
              {/* Profile Top */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AvatarInitials name={displayName} className="h-12 w-12 text-base" />
                  <div>
                    <h4 className="font-heading font-bold text-base text-foreground">
                      {displayName}
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      {institution ? institution : "College Learner"} •{" "}
                      <span className="capitalize">
                        {goal === "skill" && "Learning a skill"}
                        {goal === "exam" && "Exam preparation"}
                        {goal === "college_subject" && "College subject"}
                        {goal === "other" && "General study"}
                      </span>
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs border-emerald-500/40 text-emerald-500 font-mono">
                  Active
                </Badge>
              </div>

              {/* Topics */}
              <div>
                <div className="text-xs font-medium text-muted-foreground mb-1.5">
                  Selected Topics ({topics.length}):
                </div>
                <div className="flex flex-wrap gap-2">
                  {topics.map((t, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 bg-muted/40 p-1.5 rounded-lg border border-border/50">
                      <TopicChip topic={t.topic} />
                      <LevelPill level={t.level} />
                      <span className="text-[11px] font-mono text-muted-foreground pr-1">
                        {calculateDays(t.studyingSince)}d
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Availability */}
              <div>
                <div className="text-xs font-medium text-muted-foreground mb-1.5">
                  Free Slots ({availability.length}):
                </div>
                {availability.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    {availability.slice(0, 8).map((a, idx) => (
                      <Badge key={idx} variant="secondary" className="text-[11px] font-mono uppercase">
                        {a.day} • {a.slot}
                      </Badge>
                    ))}
                    {availability.length > 8 && (
                      <Badge variant="outline" className="text-[11px]">
                        +{availability.length - 8} more
                      </Badge>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic">No slots selected yet</p>
                )}
              </div>

              {/* Bio Preview */}
              <div>
                <div className="text-xs font-medium text-muted-foreground mb-1.5">Bio:</div>
                <p className="text-xs text-foreground/80 leading-relaxed italic bg-muted/30 p-3 rounded-xl border border-border/40 min-h-[48px]">
                  {bio.trim() ? `"${bio.trim()}"` : "Your bio will appear here as you type..."}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
