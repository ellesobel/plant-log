import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import './Tape.css';
import { formatDate } from '../dates';
import PinIcon from './PinIcon';

// Space above the slip for its tape, under a pinned note or right under the date.
const GAP = 14;
const GAP_ALONE = 6;
const MOST_LINES = 8;

// The notes on the back of a card. The pinned note is never shortened: the slip
// with the latest diary entry takes the lines that are left, and at least one.
// A pinned note that's still too long scrolls.
function CardNotes({ pinnedNote, entry }) {
  const box = useRef(null);
  const pin = useRef(null);
  const slip = useRef(null);
  const slipText = useRef(null);

  // Render again once the handwriting font arrives, so the slip is measured with it.
  const [, setFontReady] = useState(false);
  useEffect(() => {
    let current = true;
    document.fonts.load('18px Caveat').then(() => current && setFontReady(true), () => {});
    return () => { current = false; };
  }, []);

  // Runs after every render, because the care ratings change how much room there is.
  useLayoutEffect(() => {
    const above = pin.current ? pin.current.scrollHeight + GAP : GAP_ALONE;
    const room = box.current.clientHeight - above;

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
    <div className="card-notes" ref={box}>
      {pinnedNote && (
        <div className="card-pin" title="Pinned note" ref={pin}>
          <PinIcon />
          <p>{pinnedNote}</p>
        </div>
      )}
      {entry && (
        <div className="card-slip" title="Latest diary entry" ref={slip} style={{ marginTop: pinnedNote ? GAP : GAP_ALONE }}>
          <span className="tape">{formatDate(entry.date, { month: 'numeric', day: 'numeric' })}</span>
          <p ref={slipText}>{entry.text}</p>
        </div>
      )}
    </div>
  );
}

export default CardNotes;
