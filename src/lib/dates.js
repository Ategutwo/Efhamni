// Small helpers for dates and times.

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const SHORT_DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// A Date -> "2026-11-10", using the phone's own time zone.
export function toDateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Today as "2026-11-10".
export function todayString() {
  return toDateString(new Date());
}

// The date `days` days from today (use a negative number for the past).
export function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

// "2026-11-10" -> a Date at midnight in the phone's time zone.
// (new Date("2026-11-10") would use UTC and can land on the wrong day.)
export function parseDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// A Date or a database timestamp -> "Tue 10 Nov".
export function formatDate(value) {
  const date = typeof value === 'string' && value.length === 10 ? parseDate(value) : new Date(value);
  return `${SHORT_DAY_NAMES[date.getDay()]} ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`;
}

// A Date or a database timestamp -> "09:30".
export function formatTime(value) {
  const date = new Date(value);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

// "Good morning", "Good afternoon" or "Good evening".
export function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

// [1, 2, 3] -> "Mon, Tue, Wed". All seven days -> "Every day".
export function describeDays(days) {
  if (days.length === 7) return 'Every day';
  if (days.length === 0) return 'No days chosen';
  return [...days].sort().map((day) => SHORT_DAY_NAMES[day]).join(', ');
}

// Checks a time typed as "7:30" or "07:30". Returns "07:30", or null if it is not a valid time.
export function cleanTime(text) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return `${String(hours).padStart(2, '0')}:${match[2]}`;
}
