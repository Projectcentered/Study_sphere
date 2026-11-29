import type { AvailabilitySlot } from "@/types";

const DAY_LABELS: Record<string, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

const SLOT_LABELS: Record<string, string> = {
  morning: "Mornings",
  afternoon: "Afternoons",
  evening: "Evenings",
  night: "Nights",
};

/**
 * Formats an array of availability slots into a concise, human-readable summary.
 * Examples:
 * - "Evenings (Mon, Wed)"
 * - "Mornings & Evenings (Mon, Tue, Fri)"
 * - "Mon, Wed • Evening"
 */
export function formatAvailabilitySummary(slots?: AvailabilitySlot[]): string {
  if (!slots || slots.length === 0) {
    return "Flexible availability";
  }

  if (slots.length === 1) {
    const s = slots[0];
    const day = DAY_LABELS[s.day.toLowerCase()] || s.day;
    const slot = SLOT_LABELS[s.slot.toLowerCase()] || s.slot;
    return `${day} ${slot.toLowerCase()}`;
  }

  // Check if all slots share the same time slot (e.g. all evening)
  const uniqueSlots = Array.from(new Set(slots.map((s) => s.slot.toLowerCase())));
  const uniqueDays = Array.from(new Set(slots.map((s) => s.day.toLowerCase())));

  const formattedDays = uniqueDays
    .map((d) => DAY_LABELS[d] || d)
    .join(", ");

  if (uniqueSlots.length === 1) {
    const slotName = SLOT_LABELS[uniqueSlots[0]] || uniqueSlots[0];
    return `${slotName} (${formattedDays})`;
  }

  if (uniqueDays.length === 1) {
    const dayName = DAY_LABELS[uniqueDays[0]] || uniqueDays[0];
    const slotNames = uniqueSlots
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(", ");
    return `${dayName} (${slotNames})`;
  }

  // Combined format
  const slotSummary = uniqueSlots
    .map((s) => SLOT_LABELS[s] || s)
    .slice(0, 2)
    .join(" & ");

  return `${slotSummary} (${formattedDays})`;
}
