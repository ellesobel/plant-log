// Today's date where the user is, as "2026-12-27".
export function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

const SHORT = { month: 'short', day: 'numeric', year: 'numeric' };

// "2026-12-27" -> "Dec 27, 2026"
export function formatDate(date, options = SHORT) {
  const [year, month, day] = (date || '').split('-').map(Number);
  if (!year || !month || !day) return date;
  return new Date(year, month - 1, day).toLocaleDateString('en-US', options);
}

// "Apr 23 - Dec 27, 2026", with both years if they're different.
// Plants buried before death dates were saved only have the first date.
export function formatLifespan(date, deathDate) {
  if (!date || !deathDate) return formatDate(date || deathDate);
  const start = formatDate(date);
  const sameYear = date.slice(0, 4) === deathDate.slice(0, 4);
  return `${sameYear ? start.split(',')[0] : start} – ${formatDate(deathDate)}`;
}

// Whole days from one "2026-12-27" date to another.
export function countDays(from, to) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
}
