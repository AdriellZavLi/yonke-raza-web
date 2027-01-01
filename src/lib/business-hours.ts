import { businessInfo } from "@/data/business";

export interface OpenStatus {
  isOpen: boolean;
  label: string;
  detail: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function getLocalClock(date: Date, timeZone: string): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const rawHour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");

  return {
    day: WEEKDAY_MAP[weekday] ?? 1,
    minutes: hour * 60 + minute,
  };
}

function formatMinutes(total: number): string {
  const h24 = Math.floor(total / 60);
  const m = total % 60;
  const period = h24 >= 12 ? "p. m." : "a. m.";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function getOpenStatus(date: Date = new Date()): OpenStatus {
  const { day, minutes } = getLocalClock(date, businessInfo.timezone);
  const todaySlot = businessInfo.hours.find((slot) => slot.dayIndices.includes(day));

  if (!todaySlot || todaySlot.openMinutes === null || todaySlot.closeMinutes === null) {
    return {
      isOpen: false,
      label: "Cerrado hoy",
      detail: "Abrimos lun 9:30 a. m.",
    };
  }

  if (minutes >= todaySlot.openMinutes && minutes < todaySlot.closeMinutes) {
    return {
      isOpen: true,
      label: "Abierto ahora",
      detail: `Cierra ${formatMinutes(todaySlot.closeMinutes)}`,
    };
  }

  if (minutes < todaySlot.openMinutes) {
    return {
      isOpen: false,
      label: "Cerrado",
      detail: `Abre hoy ${formatMinutes(todaySlot.openMinutes)}`,
    };
  }

  const nextDayText =
    day === 6
      ? "Abrimos lun 9:30 a. m."
      : day === 5
        ? "Abrimos sáb 9:30 a. m."
        : "Abrimos mañana 9:30 a. m.";

  return {
    isOpen: false,
    label: "Cerrado",
    detail: nextDayText,
  };
}
