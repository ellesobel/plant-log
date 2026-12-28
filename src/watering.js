// When plants need water. A plant keeps `lastWatered` ("2026-12-28") and
// `waterEvery` (days). Nothing is due until both are known.
import { countDays, getToday } from './dates';

// The middle of Perenual's range, rounded down: "7-10" days is 8.
export function suggestDays(details) {
  const { value, unit } = details?.watering_general_benchmark || {};
  const range = String(value ?? '').match(/\d+/g)?.slice(0, 2).map(Number);
  if (!range) return null;
  const middle = range.reduce((sum, n) => sum + n, 0) / range.length;
  return Math.max(1, Math.floor(middle * (/week/i.test(unit) ? 7 : 1)));
}

// Days until it needs water: 0 is today, below that is late. Null if unknown.
export function getDaysLeft({ lastWatered, waterEvery }) {
  if (!lastWatered || !waterEvery) return null;
  return waterEvery - countDays(lastWatered, getToday());
}

export function needsWater(plant) {
  const daysLeft = getDaysLeft(plant);
  return daysLeft !== null && daysLeft <= 0;
}
