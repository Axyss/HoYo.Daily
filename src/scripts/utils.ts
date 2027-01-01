import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

// Timing functions
dayjs.extend(utc);
dayjs.extend(timezone);

export function getSecondsUntilNextMidnightUTC8(): number {
  const now = dayjs().tz("Asia/Shanghai");
  // Offset of 1 minute (00:01) to avoid issues with claiming at exactly midnight
  const midnightOffset = now.startOf("day").add(1, "minute");
  const nextMidnightOffset = now.isBefore(midnightOffset)
    ? midnightOffset
    : midnightOffset.add(1, "day");
  return nextMidnightOffset.add(1, "second").diff(now, "second");
}

export function getSecondsSinceLastMidnightUTC8(): number {
  const now = dayjs().tz("Asia/Shanghai");
  const lastMidnight = now.startOf("day");
  // Offset of 1 minute (00:01) to avoid issues with claiming at exactly midnight
  const lastMidnightOffset = lastMidnight.add(1, "minute");
  return now.diff(lastMidnightOffset, "second");
}

export function getMinutesUntilNextMidnightUTC8(): number {
  return getSecondsUntilNextMidnightUTC8() / 60;
}

export function happenedMoreThanADayAgo(epoch: number): boolean {
  return dayjs().unix() - epoch >= 86400;
}

// Days since 1970 in HoYoLAB's time zone (UTC+8), which is the one that decides when a day ends
export function getCheckInDay(epoch: number = dayjs().unix()): number {
  return Math.floor((epoch + 8 * 3600) / 86400);
}

export const LOGIN_ERROR = "Not logged in to HoYoLAB";

export enum NotificationState {
  DISABLED = "disabled",
  MINIMAL = "minimal",
  ENABLED = "enabled",
}
