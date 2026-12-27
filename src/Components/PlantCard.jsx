import './PlantCard.css';
import { useState, useRef } from 'react';
import ReactCardFlip from 'react-card-flip';
import { Link } from 'react-router-dom';

import { getCareFacts } from '../careFacts';
import { fetchDetails, getSavedDetails, hasFreeDetails } from '../perenual';
import FitText from './FitText';
import PlantPhoto from './PlantPhoto';
import RatingIcons from './RatingIcons';

// "2026-12-27" -> "Dec 27, 2026"
function formatDate(date) {
  const [year, month, day] = (date || '').split('-').map(Number);
  if (!year || !month || !day) return date;
  return new Date(year, month - 1, day)
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// "Apr 23 - Dec 27, 2026", with both years if they're different.
// Plants buried before death dates were saved only have the first date.
function formatLifespan(date, deathDate) {
  if (!date || !deathDate) return formatDate(date || deathDate);
  const start = formatDate(date);
  const sameYear = date.slice(0, 4) === deathDate.slice(0, 4);
  return `${sameYear ? start.split(',')[0] : start} – ${formatDate(deathDate)}`;
}

function PlantCard({ plant, handleKillPlant, isDead = false }) {
  const [flipped, setFlipped] = useState(false);
  const [details, setDetails] = useState(() => getSavedDetails(plant.id));
  const [loading, setLoading] = useState(false);

  const flip = () => {
    setFlipped(!flipped);

    // Look up care info the first time the back is shown. It's saved after that.
    if (!isDead && !flipped && !details && !loading && hasFreeDetails(plant.id)) {
      setLoading(true);
      fetchDetails(plant.id)
        .then(setDetails)
        .catch((error) => console.error("Error fetching care info:", error))
        .finally(() => setLoading(false));
    }
  };

  // The card stays on screen while it fades out, so ignore extra clicks.
  const killed = useRef(false);

  const killPlant = (e) => {
    e.stopPropagation(); // don't flip the card as it leaves
    if (killed.current) return;
    killed.current = true;
    handleKillPlant(plant);
  };

  const { water, sun, maintenance } = getCareFacts(details || {});
  const ratings = isDead ? [] : [
    { label: 'Water', icon: 'drop', fact: water },
    { label: 'Sun', icon: 'sun', fact: sun },
    { label: 'Care', icon: 'trowel', fact: maintenance },
  ].filter(({ fact }) => fact);
  const dates = isDead ? formatLifespan(plant.date, plant.deathDate) : formatDate(plant.date);
  const scientificName = plant.scientificName || details?.scientific_name?.[0];

  return (
    <ReactCardFlip isFlipped={flipped} flipDirection="horizontal">
      <button type="button" className="card card-front" onClick={flip} inert={flipped ? '' : undefined}>
        <PlantPhoto plant={{ ...plant, perenualUrl: plant.imageUrl }} className="card-photo" />
        <div className="card-caption">
          <FitText as="h4" className="card-name" maxSize={19} minSize={13} maxHeight={44}>{plant.name}</FitText>
          <small>{dates}</small>
        </div>
      </button>

      {/* Clicking anywhere flips it back; the name is a button for keyboards. */}
      <div className="card card-back" onClick={flip} inert={flipped ? undefined : ''}>
        <button type="button" className="card-title" aria-label={`${plant.name}, flip card`}>
          <FitText as="h4" className="card-name" maxSize={20} minSize={13} maxHeight={46}>{plant.name}</FitText>
          {scientificName && <i>{scientificName}</i>}
        </button>

        <small>{isDead ? dates : `Added ${dates}`}</small>

        <p className="card-notes">{plant.details}</p>

        {loading && <small>Loading care info...</small>}
        {ratings.length > 0 && (
          <div className="card-ratings">
            {ratings.map(({ label, icon, fact }) => (
              <div key={label} title={fact.text}>
                {label}
                <RatingIcons icon={icon} level={fact.level} />
              </div>
            ))}
          </div>
        )}

        <div className="card-actions">
          <Link
            to={`/plants/${plant.id}`}
            state={{ plant }}
            className="learn-more"
            onClick={(e) => e.stopPropagation()}
          >
            Learn more
          </Link>
          {!isDead && (
            <button
              type="button"
              className="to-graveyard"
              onClick={killPlant}
              aria-label={`Move ${plant.name} to the graveyard`}
              title="Move to graveyard"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M5 19V9.500a7 7 0 0 1 14 0V19ZM11.100 6.500v2.200H9v1.800h2.100v5h1.800v-5H15V8.700h-2.100V6.500Z" />
                <rect x="2.500" y="20" width="19" height="2.500" rx="1.250" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </ReactCardFlip>
  );
}

export default PlantCard;
