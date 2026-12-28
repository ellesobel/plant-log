import './EntryDialog.css';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { formatDate } from '../dates';
import CloseButton from './CloseButton';
import EntryForm from './EntryForm';
import EntryPhoto from './EntryPhoto';
import GravestoneIcon from './GravestoneIcon';

const LONG_DATE = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };

// open: { entry } to read one, { entry, editing: true } to write or change one.
function EntryDialog({ open, setOpen, plants, save, remove, onDeath, linkToPlant = true }) {
  const dialog = useRef(null);
  const [asking, setAsking] = useState(null); // 'delete' or 'discard'
  const [error, setError] = useState('');
  const changed = useRef(false);

  const { entry, editing } = open;
  const plant = plants.find(({ uid }) => uid === entry.plantUid);
  const close = () => setOpen(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element.open) element.showModal();
    return () => element.close();
  }, []);

  // Don't lose a half-written entry to a stray click or Escape.
  const tryToClose = () => {
    if (editing && changed.current) setAsking('discard');
    else close();
  };

  const deleteEntry = async () => {
    try {
      await remove(entry.id);
      close();
    } catch (err) {
      console.error('Could not delete the entry:', err);
      setError("Couldn't delete this entry. Please try again.");
    }
  };

  return (
    <dialog
      ref={dialog}
      className={`entry-dialog ${editing ? '' : 'entry-dialog-view'}`}
      aria-label={editing ? 'Write a diary entry' : `Diary entry for ${entry.plantName}`}
      onCancel={(e) => {
        if (e.target !== dialog.current) return; // the file picker was cancelled
        e.preventDefault();
        tryToClose();
      }}
      onMouseDown={(e) => { if (e.target === dialog.current) tryToClose(); }}
    >
      <div className="entry-dialog-content">
        {editing ? (
          <EntryForm
            entry={entry}
            plants={plants}
            onChange={() => { changed.current = true; }}
            onSave={async (newEntry) => { await save(newEntry); if (newEntry.died) onDeath(); close(); }}
            onCancel={tryToClose}
          />
        ) : (
          <article className="entry-view">
            <CloseButton onClick={close} />
            {entry.photo && (
              <div className="entry-view-photo">
                <EntryPhoto photo={entry.photo} alt={`${entry.plantName} on ${formatDate(entry.date)}`} />
              </div>
            )}
            <div>
              <h2>
                {plant && linkToPlant
                  ? <Link to={`/plants/${plant.id}`} state={{ plant }} title="Plant details" onClick={close}>{entry.plantName}</Link>
                  : entry.plantName}
              </h2>
              <small>{formatDate(entry.date, LONG_DATE)}</small>
              {entry.died && <div className="entry-death"><GravestoneIcon /> Moved to the graveyard</div>}
              {entry.note && <p>{entry.note}</p>}
              {asking !== 'delete' && (
                <div className="entry-actions">
                  <button type="button" className="btn btn-small" onClick={() => setOpen({ entry, editing: true })}>Edit</button>
                  <button type="button" className="btn btn-secondary btn-small" onClick={() => setAsking('delete')}>Delete</button>
                </div>
              )}
            </div>
          </article>
        )}

        {asking && (
          <div className="entry-question" role="alert">
            <p>{asking === 'delete' ? 'Delete this entry for good?' : "Close without saving what you've written?"}</p>
            <button
              type="button"
              className="btn btn-small"
              onClick={(e) => {
                if (e.detail > 1) return; // a double click on Delete isn't a yes
                if (asking === 'delete') deleteEntry();
                else close();
              }}
            >
              {asking === 'delete' ? 'Delete entry' : "Don't save"}
            </button>
            <button type="button" className="btn btn-secondary btn-small" onClick={() => setAsking(null)}>
              {asking === 'delete' ? 'Keep it' : 'Keep writing'}
            </button>
          </div>
        )}
        {error && <p className="entry-error" role="alert">{error}</p>}
      </div>
    </dialog>
  );
}

export default EntryDialog;
