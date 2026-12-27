// Turns Perenual's care info into 1-5 ratings.
const WATER_LEVELS = { none: 1, minimum: 1, average: 3, frequent: 5 };
const CARE_LEVELS = { low: 1, easy: 1, medium: 3, moderate: 3, high: 5, hard: 5 };

function getWater(plant) {
  const level = WATER_LEVELS[plant.watering?.toLowerCase()];
  if (!level) return null;

  // Perenual sends the day count with stray quotes in it, e.g. "\"7-10\""
  const { value, unit } = plant.watering_general_benchmark || {};
  const count = String(value ?? '').replace(/"/g, '').trim();
  const text = /^\d/.test(count)
    ? `Every ${count.replace(/\s*-\s*/, '–')} ${unit || 'days'}`
    : plant.watering;
  return { level, text };
}

function getSun(plant) {
  const list = [].concat(plant.sunlight || []).filter(Boolean);
  const levels = list.map((entry) => {
    const name = entry.toLowerCase();
    if (/part/.test(name)) return 3; // "part shade", "part sun/part shade"
    if (/filtered/.test(name)) return 2;
    if (/shade/.test(name)) return 1;
    if (/sun/.test(name)) return 5;
    return null;
  }).filter(Boolean);
  if (!levels.length) return null;

  const average = levels.reduce((sum, level) => sum + level, 0) / levels.length;
  const text = list.join(', ').toLowerCase();
  return { level: Math.round(average), text: text[0].toUpperCase() + text.slice(1) };
}

function getMaintenance(plant) {
  const text = plant.maintenance || plant.care_level;
  const level = CARE_LEVELS[text?.toLowerCase()];
  return level ? { level, text: text === 'Medium' ? 'Moderate' : text } : null;
}

export function getCareFacts(plant) {
  return {
    water: getWater(plant),
    sun: getSun(plant),
    maintenance: getMaintenance(plant),
  };
}
