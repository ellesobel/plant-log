import './Tape.css';
import './WaterTape.css';
import { AnimatePresence, motion } from 'framer-motion';
import DropIcon from './DropIcon';

// Tape stuck over the top of a card when the plant is thirsty. Clicking it means
// it's been watered; clicking again before the tape comes off takes that back.
function WaterTape({ show, watered, name, back = false, onClick }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.button
          type="button"
          className={`tape water-tape ${back ? 'water-tape-back' : ''}`}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={(e) => {
            e.stopPropagation(); // don't flip the card
            onClick();
          }}
          title={watered ? 'Undo' : 'Mark as watered'}
          aria-label={watered ? `${name} watered. Undo` : `Water ${name} today. Mark as watered`}
        >
          {!watered && <DropIcon />}
          {watered ? 'Watered' : 'Water today'}
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export default WaterTape;
