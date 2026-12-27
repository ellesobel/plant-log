import './EntryWall.css';
import { formatDate } from '../dates';
import EntryPhoto from './EntryPhoto';
import GravestoneIcon from './GravestoneIcon';

// Instant photos on a wall. Entries without a photo look like a paper note.
function EntryWall({ entries, showNames = true, onOpen }) {
  return (
    <ul className="entry-wall">
      {entries.map((entry) => {
        const day = formatDate(entry.date, { month: 'short', day: 'numeric' });
        return (
          <li key={entry.id}>
            <button
              type="button"
              className={`entry ${entry.photo ? '' : 'entry-paper'}`}
              onClick={() => onOpen(entry)}
            >
              {entry.photo && (
                <div className="entry-photo"><EntryPhoto photo={entry.photo} /></div>
              )}
              <div className="entry-top">
                {showNames && <h4>{entry.plantName}</h4>}
                <small>{showNames ? day : formatDate(entry.date)}</small>
              </div>
              {entry.died && <div className="entry-death"><GravestoneIcon /> Moved to the graveyard</div>}
              {entry.note && <p>{entry.note}</p>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default EntryWall;
