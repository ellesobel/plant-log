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
