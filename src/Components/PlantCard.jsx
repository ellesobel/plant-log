import './PlantCard.css';
import { useEffect, useRef, useState } from 'react';
import ReactCardFlip from 'react-card-flip';
import { Link } from 'react-router-dom';

import { getCareFacts } from '../careFacts';
import { formatDate, formatLifespan } from '../dates';
import { fetchDetails, getSavedDetails, hasFreeDetails } from '../perenual';
import { needsWater } from '../watering';
import CardNotes from './CardNotes';
import EntryPhoto from './EntryPhoto';
import FitText from './FitText';
import GravestoneIcon from './GravestoneIcon';
import JournalIcon from './JournalIcon';
import PlantPhoto from './PlantPhoto';
import RatingIcons from './RatingIcons';
import WaterTape from './WaterTape';

const TIME_TO_UNDO = 4000;

// The front shows your latest diary photo of the plant, if there is one.
function PlantCard({
  plant, diaryPhoto, latestEntry, diaryLoaded, handleKillPlant, isDead = false,
  justWatered = false, toggleWatered, finishWatering,
}) {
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
    e.stopPropagation(); // don't flip the card
    if (killed.current) return;
    handleKillPlant(plant);
    killed.current = true;
  };

  // The tape says "Watered" for a moment before it comes off.
  useEffect(() => {
    if (!justWatered) return;
    const timer = setTimeout(() => finishWatering(plant.uid), TIME_TO_UNDO);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [justWatered, plant.uid]);

  const taped = !isDead && (justWatered || needsWater(plant));
  const tape = { show: taped, watered: justWatered, name: plant.name, onClick: () => toggleWatered(plant) };

  const { water, sun, maintenance } = getCareFacts(details || {});
  const ratings = isDead ? [] : [
    { label: 'Water', icon: 'drop', fact: water },
    { label: 'Sun', icon: 'sun', fact: sun },
    { label: 'Care', icon: 'trowel', fact: maintenance },
  ].filter(({ fact }) => fact);
  const dates = isDead ? formatLifespan(plant.date, plant.deathDate) : formatDate(plant.date);
  const entryText = latestEntry?.note || (latestEntry?.died ? 'Moved to the graveyard' : 'Added a photo');
  const scientificName = plant.scientificName || details?.scientific_name?.[0];

  return (
    <ReactCardFlip isFlipped={flipped} flipDirection="horizontal">
      <div className="card-side" inert={flipped ? '' : undefined}>
        <button type="button" className="card card-front" onClick={flip}>
          {diaryPhoto && <EntryPhoto photo={diaryPhoto} alt={plant.name} className="card-photo" />}
          {!diaryPhoto && diaryLoaded && (
            <PlantPhoto plant={{ ...plant, perenualUrl: plant.imageUrl }} className="card-photo" />
          )}
          <div className="card-caption">
            <FitText as="h4" className="card-name" maxSize={20} minSize={13} maxHeight={46}>{plant.name}</FitText>
            <small>{dates}</small>
          </div>
        </button>
        <WaterTape {...tape} />
      </div>

      {/* Clicking anywhere flips it back; the name is a button for keyboards. */}
      <div className={`card card-back ${taped ? 'card-taped' : ''}`} onClick={flip} inert={flipped ? undefined : ''}>
        <WaterTape {...tape} back />
        <button type="button" className="card-title" aria-label={`${plant.name}, flip card`}>
          <FitText as="h4" className="card-name" maxSize={20} minSize={13} maxHeight={46}>{plant.name}</FitText>
          {scientificName && (
            <FitText as="i" maxSize={14} minSize={11} maxHeight={18}>{scientificName}</FitText>
          )}
        </button>

        <CardNotes
          pinnedNote={plant.details}
          entry={latestEntry && { text: entryText, date: latestEntry.date }}
        />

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
            className="btn btn-small learn-more"
            onClick={(e) => e.stopPropagation()}
          >
            Learn more
          </Link>
          {!isDead && (
            <div className="card-icons">
              <Link
                to="/diary"
                state={{ newEntryFor: plant.uid }}
                className="card-icon"
                onClick={(e) => e.stopPropagation()}
                aria-label={`Write a diary entry about ${plant.name}`}
                title="Write a diary entry"
              >
                <JournalIcon />
              </Link>
              <button
                type="button"
                className="card-icon to-graveyard"
                onClick={killPlant}
                aria-label={`Move ${plant.name} to the graveyard`}
                title="Move to graveyard"
              >
                <GravestoneIcon />
              </button>
            </div>
          )}
        </div>
      </div>
    </ReactCardFlip>
  );
}

export default PlantCard;
