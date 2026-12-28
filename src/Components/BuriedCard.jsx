import './BuriedCard.css';
import { useEffect, useRef, useState } from 'react';
import GravestoneIcon from './GravestoneIcon';

const TIME_TO_UNDO = 8000;

// Holds a plant's place in the garden for a few seconds after it's marked dead.
function BuriedCard({ plant, onUndo, onDone }) {
  const [waiting, setWaiting] = useState(false); // don't vanish from under the pointer

  // The time could run out while this fades away after Undo.
  const undone = useRef(false);

  useEffect(() => {
    if (waiting) return;
    const timer = setTimeout(() => { if (!undone.current) onDone(); }, TIME_TO_UNDO);
    return () => clearTimeout(timer);
    // Only restart when the pointer or focus moves, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting]);

  return (
    <div className="buried-card" role="status">
      <GravestoneIcon />
      <p><b>{plant.name}</b> moved to the graveyard</p>
      <button
        type="button"
        className="btn btn-small"
        onClick={() => { undone.current = true; onUndo(); }}
        onMouseEnter={() => setWaiting(true)}
        onMouseLeave={() => setWaiting(false)}
        onFocus={() => setWaiting(true)}
        onBlur={() => setWaiting(false)}
      >
        Undo
      </button>
    </div>
  );
}

export default BuriedCard;
