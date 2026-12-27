import { useLayoutEffect, useRef } from 'react';

import { formatDate } from '../dates';
import PinIcon from './PinIcon';

const GAP = 9;
const MOST_LINES = 8;

// The notes on the back of a card. The pinned note is never shortened: the slip
// with the latest diary entry takes the lines that are left, and at least one.
// A pinned note that's still too long scrolls.
function CardNotes({ pinnedNote, entry }) {
  const box = useRef(null);
  const pin = useRef(null);
  const slip = useRef(null);
  const slipText = useRef(null);

  // Runs after every render, because the care ratings change how much room there is.
  useLayoutEffect(() => {
    const pinHeight = pin.current ? pin.current.scrollHeight : 0;
    const room = box.current.clientHeight - (pinHeight && slip.current ? pinHeight + GAP : pinHeight);

    if (slip.current) {
      let lines = MOST_LINES;
      do {
        slipText.current.style.webkitLineClamp = lines;
        lines -= 1;
      } while (lines > 0 && slip.current.offsetHeight > room);
    }
    pin.current?.classList.toggle('card-pin-long', pin.current.scrollHeight > pin.current.clientHeight);
  });

  return (
    <div className="card-notes" ref={box} style={{ gap: GAP }}>
      {pinnedNote && (
        <div className="card-pin" title="Pinned note" ref={pin}>
          <PinIcon />
          <p>{pinnedNote}</p>
        </div>
      )}
      {entry && (
        <div className="card-slip" title="Latest diary entry" ref={slip}>
          <p ref={slipText}>{entry.text}</p>
          <small>{formatDate(entry.date, { month: 'short', day: 'numeric' })}</small>
        </div>
      )}
    </div>
  );
}

export default CardNotes;
