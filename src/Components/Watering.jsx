import './PinnedNote.css';
import './Watering.css';
import { useState } from 'react';
import { formatDate, getToday } from '../dates';
import { getDaysLeft } from '../watering';
import DropIcon from './DropIcon';

function describe(daysLeft) {
  if (daysLeft === null) return 'Not watered yet';
  if (daysLeft <= 0) return 'Water today';
  return daysLeft === 1 ? 'Water tomorrow' : `Water in ${daysLeft} days`;
}

const everyDays = (days) => (days === 1 ? 'every day' : `every ${days} days`);

// When a plant needs water next, for its details page. `suggested` is how many
// days its care info says, or null.
function Watering({ plant, suggested, onSave }) {
  const [draft, setDraft] = useState(null); // null when not editing
  const [error, setError] = useState('');

  const waterEvery = plant.waterEvery || suggested;
  const { lastWatered } = plant;
  const daysLeft = getDaysLeft({ lastWatered, waterEvery });

  const save = (changes) => {
    try {
      onSave(changes);
      setDraft(null);
      setError('');
    } catch (err) {
      console.error('Could not save the watering:', err);
      setError("Couldn't save this. Your browser may be out of space.");
    }
  };

  const edit = () => setDraft({ waterEvery: waterEvery || '', lastWatered: lastWatered || '' });

  if (draft) {
    return (
      <section className="pinned-note watering" aria-label="Watering">
        <DropIcon />
        <form onSubmit={(e) => {
          e.preventDefault();
          save({ waterEvery: Number(draft.waterEvery), lastWatered: draft.lastWatered });
        }}
        >
          <div className="watering-fields">
            <label>
              Days between watering
              <input
                type="number"
                min="1"
                max="365"
                step="1"
                required
                autoFocus
                value={draft.waterEvery}
                onChange={(e) => setDraft({ ...draft, waterEvery: e.target.value })}
              />
            </label>
            <label>
              Last watered
              <input
                type="date"
                max={getToday()}
                value={draft.lastWatered}
                onChange={(e) => setDraft({ ...draft, lastWatered: e.target.value })}
              />
            </label>
          </div>
          {error && <p className="entry-error" role="alert">{error}</p>}
          <div className="entry-actions">
            <button type="submit" className="btn btn-small">Save</button>
            <button type="button" className="btn btn-secondary btn-small" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </form>
      </section>
    );
  }

  return (
    <section className="pinned-note watering" aria-label="Watering">
      <DropIcon />
      <div className="watering-text">
        <p>{waterEvery ? describe(daysLeft) : 'How often does it need water?'}</p>
        {waterEvery && (
          <small>
            {lastWatered
              ? `Last watered ${formatDate(lastWatered)}, ${everyDays(waterEvery)}`
              : `Needs it ${everyDays(waterEvery)}`}
          </small>
        )}
        {error && <p className="entry-error" role="alert">{error}</p>}
      </div>
      <div className="entry-actions">
        {waterEvery && lastWatered !== getToday() && (
          <button type="button" className="btn btn-small" onClick={() => save({ waterEvery, lastWatered: getToday() })}>
            Watered today
          </button>
        )}
        <button type="button" className="btn btn-secondary btn-small" onClick={edit}>{waterEvery ? 'Edit' : 'Set days'}</button>
      </div>
    </section>
  );
}

export default Watering;
