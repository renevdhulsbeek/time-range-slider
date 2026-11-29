// Time helpers. Values are minutes since midnight; attributes use "HH:MM" (24-hour, event-local time).

/** "08:30" | "8:30" | 510 → 510. Returns NaN for anything else. */
export function toMinutes(value) {
  if (typeof value === 'number') return value;
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(value ?? '').trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
}

/** 510 → "08:30" */
export function toHHMM(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/** 810 → { time: "1:30", period: "PM" } (12-hour, no leading zero) */
export function toParts(minutes) {
  const h = Math.floor(minutes / 60);
  const mm = String(minutes % 60).padStart(2, '0');
  return { time: `${h % 12 === 0 ? 12 : h % 12}:${mm}`, period: h >= 12 ? 'PM' : 'AM' };
}

/** 810 → "1:30 PM" */
export function toLabel(minutes) {
  const { time, period } = toParts(minutes);
  return `${time} ${period}`;
}
