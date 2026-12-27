import './PinnedNote.css';
import { useState } from 'react';
import PinIcon from './PinIcon';

// The note from when the plant was added. It can be changed here.
function PinnedNote({ note, onSave }) {
  const [draft, setDraft] = useState(null); // null when not editing
  const [error, setError] = useState('');

  const save = (e) => {
    e.preventDefault();
    try {
      onSave(draft.trim());
      setDraft(null);
      setError('');
    } catch (err) {
      console.error('Could not save the note:', err);
      setError("Couldn't save this note. Your browser may be out of space.");
    }
  };

  if (draft === null && !note) {
    return (
      <button type="button" className="btn btn-secondary btn-small" onClick={() => setDraft('')}>Add a pinned note</button>
    );
  }

  return (
    <section className="pinned-note" aria-label="Pinned note">
      <PinIcon />
      {draft === null ? (
        <>
          <p>{note}</p>
          <button type="button" className="btn btn-secondary btn-small" onClick={() => setDraft(note)}>Edit</button>
        </>
      ) : (
        <form onSubmit={save}>
          <textarea
            rows="3"
            autoFocus
            aria-label="Pinned note"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          {error && <p className="entry-error" role="alert">{error}</p>}
          <div className="entry-actions">
            <button type="submit" className="btn">Save note</button>
            <button type="button" className="btn btn-secondary" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </form>
      )}
    </section>
  );
}

export default PinnedNote;
