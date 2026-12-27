import './QuickFacts.css';

const ICONS = {
  drop: <path d="M12 2.5C12 2.5 5 10.6 5 15a7 7 0 0 0 14 0C19 10.6 12 2.5 12 2.5Z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4.8" />
      <path
        d="M12 1.8v2.6M12 19.6v2.6M1.800 12h2.600M19.600 12h2.600M4.800 4.800l1.800 1.800M17.400 17.400l1.800 1.800M4.800 19.200l1.800-1.800M17.400 6.600l1.800-1.800"
        stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"
      />
    </>
  ),
  trowel: (
    <g transform="rotate(45 12 12)">
      <rect x="9.900" y="-1.500" width="4.200" height="8.500" rx="2.100" />
      <rect x="11.100" y="6" width="1.800" height="5" />
      <path d="M7.600 10.500h8.800c.7 0 1.100.5 1.100 1.200 0 5.300-2.700 9.600-5.500 12.300-2.800-2.700-5.500-7-5.500-12.300 0-.7.4-1.200 1.100-1.200Z" />
    </g>
  ),
};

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

function Rating({ label, icon, fact }) {
  if (!fact) return null;
  return (
    <div className={`rating rating-${icon}`}>
      <span className="rating-label">{label}</span>
      <div>
        <div className="rating-icons" role="img" aria-label={`${fact.level} out of 5`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <svg key={n} viewBox="0 0 24 24" className={n <= fact.level ? 'filled' : ''} aria-hidden="true">
              {ICONS[icon]}
            </svg>
          ))}
        </div>
        <p className="rating-text">{fact.text}</p>
      </div>
    </div>
  );
}

function QuickFacts({ plant }) {
  const water = getWater(plant);
  const sun = getSun(plant);
  const maintenance = getMaintenance(plant);

  const attracts = [].concat(plant.attracts || []).map((name) => name.trim().toLowerCase()).filter(Boolean);
  const tags = [
    plant.type,
    plant.flowering_season && `Blooms in ${plant.flowering_season.toLowerCase()}`,
    attracts.length > 0 && `Attracts ${attracts.join(', ')}`,
  ].filter(Boolean);

  const hasFacts = water || sun || maintenance || tags.length > 0;

  return (
    <div className="quick-facts">
      <h3>Quick Facts</h3>
      {!hasFacts && <p className="rating-text">Care info isn&apos;t available for this plant.</p>}
      <Rating label="Water" icon="drop" fact={water} />
      <Rating label="Sun" icon="sun" fact={sun} />
      <Rating label="Maintenance" icon="trowel" fact={maintenance} />
      {tags.length > 0 && (
        <ul className="fact-tags">
          {tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
      )}
    </div>
  );
}

export default QuickFacts;
