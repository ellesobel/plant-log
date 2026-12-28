import { AnimatePresence, motion } from 'framer-motion';
import './PlantDeck.css'
import BuriedCard from "./BuriedCard";
import PlantCard from "./PlantCard";
import { useDiary } from "../useDiary";

function PlantDeck({
  plants, isDead = false,
  handleKillPlant, buried = {}, undoKill, finishKill,
  justWatered = {}, toggleWatered, finishWatering,
}) {
  const { entries, failed } = useDiary();
  const loaded = entries || failed;

  // Entries are sorted newest first, so this finds the latest photo.
  const getDiaryPhoto = (plant) => (
    entries?.find((entry) => entry.plantUid === plant.uid && entry.photo)?.photo
  );

  return (
    <div className="plant-deck">
      <AnimatePresence mode="popLayout">
        {plants.map((plant) => (
          <motion.div
            // A new key makes the card and its Undo outline fade into each other.
            key={buried[plant.uid] ? `${plant.uid}-buried` : plant.uid}
            layout="position"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: buried[plant.uid] ? 0.5 : 0.2, ease: 'easeOut' }}
          >
            {buried[plant.uid] ? (
              <BuriedCard
                plant={plant}
                onUndo={() => undoKill(plant.uid)}
                onDone={() => finishKill(plant.uid)}
              />
            ) : (
              <PlantCard
                plant={plant}
                diaryPhoto={getDiaryPhoto(plant)}
                latestEntry={entries?.find((entry) => entry.plantUid === plant.uid)}
                diaryLoaded={Boolean(loaded)}
                handleKillPlant={handleKillPlant}
                justWatered={Boolean(justWatered[plant.uid])}
                toggleWatered={toggleWatered}
                finishWatering={finishWatering}
                isDead={isDead}
              />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default PlantDeck;
