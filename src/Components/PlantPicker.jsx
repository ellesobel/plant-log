import './PlantPicker.css';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import PlantPhoto from './PlantPhoto';

const FADE = 72; // how wide the faded edge gets

function Arrow({ direction, onClick }) {
  return (
    <button
      type="button"
      className={`plant-picker-arrow plant-picker-${direction}`}
      tabIndex={-1} // the arrow keys already move through the plants
      onClick={onClick}
      aria-label={direction === 'left' ? 'Earlier plants' : 'More plants'}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={direction === 'left' ? 'M15 5 8 12l7 7' : 'm9 5 7 7-7 7'} />
      </svg>
    </button>
  );
}

// A row of plants to choose one from. An edge fades out, with an arrow on it,
// when there are more plants that way.
function PlantPicker({ plants, value, onChange }) {
  const row = useRef(null);
  const [more, setMore] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const { scrollLeft, scrollWidth, clientWidth, style } = row.current;
    const left = Math.max(0, scrollLeft);
    const right = Math.max(0, scrollWidth - clientWidth - scrollLeft);
    style.setProperty('--fade-left', `${Math.min(left, FADE)}px`);
    style.setProperty('--fade-right', `${Math.min(right, FADE)}px`);
    setMore((prev) => (
      prev.left === left > 1 && prev.right === right > 1 ? prev : { left: left > 1, right: right > 1 }
    ));
  }, []);

  useEffect(() => {
    const observer = new ResizeObserver(measure);
    observer.observe(row.current);
    return () => observer.disconnect();
  }, [measure]);

  // Bring the chosen plant out from under a faded edge.
  const opened = useRef(false);
  useLayoutEffect(() => {
    row.current.querySelector('label:has(:checked)')?.scrollIntoView({
      behavior: opened.current ? 'smooth' : 'instant',
      block: 'nearest',
      inline: 'nearest',
    });
    opened.current = true;
    measure();
  }, [value, measure]);

  const scroll = (direction) => row.current.scrollBy({
    left: direction * (row.current.clientWidth - 2 * FADE),
    behavior: 'smooth',
  });

  return (
    <div className="plant-picker">
      <div className="entry-plants" ref={row} onScroll={measure}>
        {plants.map((plant) => (
          <label key={plant.uid}>
            <input
              type="radio"
              name="plant"
              value={plant.uid}
              checked={plant.uid === value}
              onChange={() => onChange(plant.uid)}
            />
            <PlantPhoto plant={{ ...plant, perenualUrl: plant.imageUrl }} alt="" renew={false} />
            {plant.name}
          </label>
        ))}
      </div>
      {more.left && <Arrow direction="left" onClick={() => scroll(-1)} />}
      {more.right && <Arrow direction="right" onClick={() => scroll(1)} />}
    </div>
  );
}

export default PlantPicker;
