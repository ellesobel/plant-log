import { getCareFacts } from '../careFacts';
import RatingIcons from './RatingIcons';
import './QuickFacts.css';

function Rating({ label, icon, fact }) {
  if (!fact) return null;
  return (
    <div className="rating">
      <span className="rating-label">{label}</span>
      <div>
        <RatingIcons icon={icon} level={fact.level} />
        <p className="rating-text">{fact.text}</p>
      </div>
    </div>
  );
}

function QuickFacts({ plant }) {
  const { water, sun, maintenance } = getCareFacts(plant);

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
