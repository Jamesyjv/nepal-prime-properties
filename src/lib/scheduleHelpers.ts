import { DayOfWeek } from "@/types";

/**
 * Weekly Schedule Helper Functions for Nepal Prime Properties
 * 
 * Rules:
 * - The work week runs Sunday (आइतबार) to Friday (शुक्रबार).
 * - On every Saturday at 12:00:00 AM (midnight), the weekly board resets and becomes completely blank!
 * - A week cycle is identified by its start timestamp (Saturday 00:00:00 local time).
 */

export interface DayInfo {
  dayName: DayOfWeek;
  nepaliName: string;
  dateStr: string; // YYYY-MM-DD (e.g. "2026-11-26")
  formattedShort: string; // e.g. "Nov 26"
  formattedLong: string; // e.g. "Thursday, Nov 26, 2026"
  dayNum: number;
  monthStr: string;
  year: number;
  isToday: boolean;
  isWeekend: boolean;
}

export interface WeekCycleInfo {
  cycleId: string; // e.g. "2026-11-21" (Saturday 00:00)
  startDate: Date; // Saturday 00:00:00
  endDate: Date; // Following Saturday 00:00:00 (Reset boundary)
  formattedRange: string; // e.g. "Nov 22 – Nov 27, 2026"
  days: DayInfo[];
}

export const DAYS_ORDER: { dayName: DayOfWeek; nepaliName: string; dayIndex: number }[] = [
  { dayName: "Sunday", nepaliName: "आइतबार", dayIndex: 0 },
  { dayName: "Monday", nepaliName: "सोमबार", dayIndex: 1 },
  { dayName: "Tuesday", nepaliName: "मंगलबार", dayIndex: 2 },
  { dayName: "Wednesday", nepaliName: "बुधबार", dayIndex: 3 },
  { dayName: "Thursday", nepaliName: "बिहीबार", dayIndex: 4 },
  { dayName: "Friday", nepaliName: "शुक्रबार", dayIndex: 5 },
  { dayName: "Saturday", nepaliName: "शनिवार (विश्राम / रिसेट)", dayIndex: 6 },
];

/**
 * Get current week cycle details based on Saturday 12:00 AM reset boundary.
 */
export function getWeekCycleInfo(referenceDate: Date = new Date()): WeekCycleInfo {
  const now = new Date(referenceDate);
  const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

  // Calculate days since the cycle started on Saturday 00:00:00
  // If today is Saturday (6), daysSinceSaturday = 0 (today at 00:00 was reset)
  // If today is Sunday (0), daysSinceSaturday = 1
  // If today is Thursday (4), daysSinceSaturday = 5
  // If today is Friday (5), daysSinceSaturday = 6
  const daysSinceSaturday = (dayOfWeek + 1) % 7;

  const startDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - daysSinceSaturday,
    0,
    0,
    0,
    0
  );

  // Next Saturday 00:00:00 is the reset moment
  const endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000);

  // Cycle ID formatted as YYYY-MM-DD of the start Saturday
  const cycleId = startDate.toISOString().split("T")[0];

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Days list: Sunday through Saturday
  const days: DayInfo[] = DAYS_ORDER.map(({ dayName, nepaliName, dayIndex }) => {
    // Offset from startDate (Saturday): Sunday is +1 day, Monday is +2, ..., Friday is +6, Saturday is +7
    const dayOffset = dayIndex === 6 ? 7 : dayIndex + 1;
    const targetDate = new Date(startDate.getTime() + dayOffset * 24 * 60 * 60 * 1000);

    const isToday =
      targetDate.getFullYear() === now.getFullYear() &&
      targetDate.getMonth() === now.getMonth() &&
      targetDate.getDate() === now.getDate();

    const yyyy = targetDate.getFullYear();
    const mm = String(targetDate.getMonth() + 1).padStart(2, "0");
    const dd = String(targetDate.getDate()).padStart(2, "0");
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const monthStr = monthNames[targetDate.getMonth()];
    const dayNum = targetDate.getDate();

    return {
      dayName,
      nepaliName,
      dateStr,
      formattedShort: `${monthStr} ${dayNum}`,
      formattedLong: `${dayName}, ${monthStr} ${dayNum}, ${yyyy}`,
      dayNum,
      monthStr,
      year: yyyy,
      isToday,
      isWeekend: dayName === "Saturday",
    };
  });

  // Calculate formatted range: Sunday to Friday (working week)
  const sunday = days.find((d) => d.dayName === "Sunday");
  const friday = days.find((d) => d.dayName === "Friday");
  const formattedRange = `${sunday?.monthStr} ${sunday?.dayNum} – ${friday?.monthStr} ${friday?.dayNum}, ${now.getFullYear()}`;

  return {
    cycleId,
    startDate,
    endDate,
    formattedRange,
    days,
  };
}

/**
 * Get date string (YYYY-MM-DD) for a specific day in the current week cycle.
 */
export function getDateForDay(dayName: DayOfWeek, referenceDate: Date = new Date()): string {
  const info = getWeekCycleInfo(referenceDate);
  const found = info.days.find((d) => d.dayName === dayName);
  return found ? found.dateStr : new Date().toISOString().split("T")[0];
}

/**
 * Calculate countdown string until next Saturday 12:00 AM (e.g. "1 day 9 hrs left")
 */
export function getTimeUntilSaturdayReset(referenceDate: Date = new Date()): {
  formatted: string;
  hoursLeft: number;
  daysLeft: number;
  minutesLeft: number;
} {
  const { endDate } = getWeekCycleInfo(referenceDate);
  const diffMs = endDate.getTime() - referenceDate.getTime();

  if (diffMs <= 0) {
    return { formatted: "Resetting now", hoursLeft: 0, daysLeft: 0, minutesLeft: 0 };
  }

  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const daysLeft = Math.floor(totalMinutes / (60 * 24));
  const hoursLeft = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutesLeft = totalMinutes % 60;

  let formatted = "";
  if (daysLeft > 0) {
    formatted = `${daysLeft}d ${hoursLeft}h until reset`;
  } else if (hoursLeft > 0) {
    formatted = `${hoursLeft}h ${minutesLeft}m until reset`;
  } else {
    formatted = `${minutesLeft}m until Saturday 12 AM reset`;
  }

  return {
    formatted,
    hoursLeft,
    daysLeft,
    minutesLeft,
  };
}
