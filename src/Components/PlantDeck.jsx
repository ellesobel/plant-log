import { AnimatePresence, motion } from 'framer-motion';
import './PlantDeck.css'
import PlantCard from "./PlantCard";

function PlantDeck({ plants, handleKillPlant, isDead = false }) {
  // The same plant can be logged twice, so number repeats to keep keys unique.
  const seen = {};
  const keyedPlants = plants.map((plant) => {
    const base = `${plant.id}-${plant.date}-${plant.details}`;
    seen[base] = (seen[base] || 0) + 1;
    return { plant, key: `${base}-${seen[base]}` };
  });

  return (
    <div className="plant-deck">
      <AnimatePresence mode="popLayout">
        {keyedPlants.map(({ plant, key }) => (
          <motion.div
            key={key}
            layout="position"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <PlantCard
              plant={plant}
              handleKillPlant={handleKillPlant}
              isDead={isDead}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default PlantDeck;
