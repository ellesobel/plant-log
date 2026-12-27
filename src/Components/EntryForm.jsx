import { useState } from 'react';

import { getToday } from '../dates';
import { shrinkPhoto } from '../diary';
import EntryPhoto from './EntryPhoto';
import PlantPhoto from './PlantPhoto';

function EntryForm({ entry, plants, onChange, onSave, onCancel }) {
  const [plantUid, setPlantUid] = useState(entry.plantUid || '');
  const [date, setDate] = useState(entry.date || getToday);
  const [note, setNote] = useState(entry.note || '');
  const [photo, setPhoto] = useState(entry.photo || null);
  const [died, setDied] = useState(Boolean(entry.died));
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  // Dead plants only show up if the entry is already about one.
  const choices = plants.filter((plant) => !plant.isDead || plant.uid === entry.plantUid);

  // Once an entry has sent a plant to the graveyard, that stays ticked.
  const alreadyDead = plants.find(({ uid }) => uid === plantUid)?.isDead;

  const update = (setter) => (value) => {
    setter(value);
    setMessage('');
    onChange();
  };

  const choosePhoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // so the same file can be picked again
    if (!file) return;
    setBusy(true);
    try {
      update(setPhoto)(await shrinkPhoto(file));
    } catch (error) {
      console.error('Could not read the photo:', error);
      setMessage("That photo couldn't be opened. Try a JPG or PNG.");
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const plant = plants.find(({ uid }) => uid === plantUid);
    if (!plant && plantUid !== entry.plantUid) return setMessage('Pick a plant first.');
    if (!plantUid) return setMessage('Pick a plant first.');
    if (!note.trim() && !photo && !died) return setMessage('Add a note or a photo first.');

    setBusy(true);
    try {
      await onSave({
        ...entry,
        plantUid,
        plantName: plant?.name || entry.plantName,
        date,
        note: note.trim(),
        photo,
        died,
      });
    } catch (error) {
      console.error('Could not save the entry:', error);
      setMessage("Couldn't save this entry. Your browser may be out of space.");
      setBusy(false);
    }
  };

  return (
    <form className="entry-form" onSubmit={submit}>
      <h2>{entry.id ? 'Edit entry' : 'New entry'}</h2>

      <fieldset>
        <legend>Plant</legend>
        <div className="entry-plants">
          {choices.map((plant) => (
            <label key={plant.uid}>
              <input
                type="radio"
                name="plant"
                value={plant.uid}
                checked={plant.uid === plantUid}
                onChange={() => { update(setPlantUid)(plant.uid); setDied(false); }}
              />
              <PlantPhoto plant={{ ...plant, perenualUrl: plant.imageUrl }} alt="" renew={false} />
              {plant.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="entry-fields">
        <div className="entry-text">
          <label>
            Day
            <input type="date" required value={date} max={getToday()} onChange={(e) => update(setDate)(e.target.value)} />
          </label>
          <label>
            Note
            <textarea rows="7" value={note} onChange={(e) => update(setNote)(e.target.value)} />
          </label>
          {!alreadyDead && (
            <label className="entry-died">
              <input type="checkbox" checked={died} onChange={(e) => update(setDied)(e.target.checked)} />
              This plant died
            </label>
          )}
        </div>

        <div className="entry-photo-field">
          <label>
            <input type="file" accept="image/*" aria-label="Add a photo" title="Add a photo" onChange={choosePhoto} />
            <div className="entry-photo-box">
              {photo ? <EntryPhoto photo={photo} alt="Your photo" /> : (
                <div className="entry-photo-empty">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 7h3.500L9 4.500h6L16.500 7H20a1.500 1.500 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 20 19H4a1.500 1.500 0 0 1-1.500-1.500v-9A1.500 1.500 0 0 1 4 7Z" />
                    <circle cx="12" cy="12.800" r="3.600" />
                  </svg>
                </div>
              )}
            </div>
            {photo && <b className="btn btn-secondary btn-small">Change photo</b>}
          </label>
          {photo && (
            <button type="button" className="btn btn-secondary btn-small" onClick={() => update(setPhoto)(null)}>Remove photo</button>
          )}
        </div>
      </div>

      <p className="entry-error" role="status">{message}</p>
      <div className="entry-actions">
        <button type="submit" className="btn" disabled={busy}>Save entry</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default EntryForm;
