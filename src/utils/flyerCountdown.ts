export const CONCERT_START = '2026-12-27T13:00:00+01:00';

export function getFlyerCountdown(remainingMs: number): string {
  const hourMs = 3_600_000;
  const dayMs = 24 * hourMs;
  if (remainingMs <= 0) return '';
  if (remainingMs < hourMs) return '<1 HOUR LEFT';
  const inDays = remainingMs >= dayMs;
  const count = Math.floor(remainingMs / (inDays ? dayMs : hourMs));
  const unit = inDays ? 'DAY' : 'HOUR';
  return count + ' ' + unit + (count === 1 ? '' : 'S') + ' LEFT';
}
