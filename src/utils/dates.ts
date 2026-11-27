export interface TimeDifference {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  hours: number;
  minutes: number;
  seconds: number;
  isFuture: boolean;
}

export function computeElapsedSince(dateStr: string, now = new Date()): TimeDifference {
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) {
    return {
      years: 0,
      months: 0,
      days: 0,
      totalDays: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isFuture: false,
    };
  }

  const diffMs = now.getTime() - target.getTime();
  const isFuture = diffMs < 0;
  const absMs = Math.abs(diffMs);

  const totalSeconds = Math.floor(absMs / 1000);
  const totalDays = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const years = Math.floor(totalDays / 365);
  const remainingAfterYears = totalDays % 365;
  const months = Math.floor(remainingAfterYears / 30);
  const days = remainingAfterYears % 30;

  return { years, months, days, totalDays, hours, minutes, seconds, isFuture };
}

export function computeNextMidnightUnlock(targetDateStr?: string): string | null {
  if (!targetDateStr) return null;
  const parsed = new Date(`${targetDateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

export function formatReadableDate(dateStr?: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function addDaysIso(days: number, from = new Date()): string {
  const d = new Date(from.getTime() + days * 86400 * 1000);
  return d.toISOString();
}
