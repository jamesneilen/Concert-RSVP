import { CONCERT_START } from './flyerCountdown.ts';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const concertStart = Date.parse(CONCERT_START);
// Cameroon uses UTC+1 year-round. Compare local calendar dates so the daily
// campaign changes at midnight, rather than at the concert's 1 PM start time.
const cameroonDay = (time: number) => Math.floor((time + HOUR) / DAY);

export function getCampaignCountdown(now = Date.now()) {
  const date = new Date(now + HOUR).toISOString().slice(0, 10);
  const days = cameroonDay(concertStart) - cameroonDay(now);
  if (days > 0) {
    return { number: String(days), label: days === 1 ? 'DAY TO GO' : 'DAYS TO GO', date };
  }
  const remaining = concertStart - now;
  if (remaining > 0) {
    const hours = Math.ceil(remaining / HOUR);
    return {
      number: remaining < HOUR ? '<1' : String(hours),
      label: hours === 1 ? 'HOUR TO GO' : 'HOURS TO GO',
      date,
    };
  }
  return days === 0
    ? { number: 'TODAY', label: 'LET THE MUSIC BEGIN', date }
    : { number: '2026', label: 'THANK YOU FOR THE MUSIC', date };
}
