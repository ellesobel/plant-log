import { useState, useEffect } from 'react';
import PlantDeck from './Components/PlantDeck';
import HomeLink from './Components/HomeLink';
import { getToday } from './dates';
import { deleteEntry, saveEntry } from './diary';
import { loadPlants, markDead, revive } from './plants';
import AddPlantOverlay from './Components/AddPlantOverlay';
import { NavLink } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import './Garden.css';

function Garden() {
  const [plants, setPlants] = useState(() => loadPlants('plants'));
  const [showOverlay, setShowOverlay] = useState(false);
  // Plants that were just marked dead and can still be brought back. They're
  // already in the graveyard, but keep their place here until the time is up.
  // Each uid leads to its diary entry's id, once that's saved.
  const [buried, setBuried] = useState({});

  useEffect(() => {
    localStorage.setItem('plants', JSON.stringify(plants.filter(({ uid }) => !buried[uid])));
  }, [plants, buried]);

  const addPlant = (newPlant) => {
    setPlants(prev => [...prev, newPlant]);
  };

  const handleKillPlant = ({ uid, name }) => {
    const date = getToday();
    markDead(uid, date);

    const id = crypto.randomUUID();
    const entrySaved = saveEntry({ id, plantUid: uid, plantName: name, date, note: '', photo: null, died: true })
      .then(() => id)
      .catch((error) => console.error('Could not add the death to the diary:', error));
    setBuried((prev) => ({ ...prev, [uid]: entrySaved }));
  };

  const stopHoldingPlace = (uid) => setBuried((prev) => {
    const rest = { ...prev };
    delete rest[uid];
    return rest;
  });

  const undoKill = (uid) => {
    revive(uid);
    buried[uid]
      .then((id) => id && deleteEntry(id))
      .catch((error) => console.error('Could not remove the death from the diary:', error));
    stopHoldingPlace(uid);
  };

  const finishKill = (uid) => {
    setPlants((prev) => prev.filter((plant) => plant.uid !== uid));
    stopHoldingPlace(uid);
  };

  return (
    <div className="garden" id="garden">
      <HomeLink />

      <h1>My Garden</h1>
      <h2 id="slogan">Track your plants, note their needs, watch them thrive</h2>

      <button id="new-plant-btn" className="btn" onClick={() => setShowOverlay(true)}>
        Log new plant
      </button>
      <NavLink to="/diary" id="diary-link" className="btn btn-secondary" end>My diary</NavLink>

      <AnimatePresence>
        {showOverlay && (
          <AddPlantOverlay
            key="add-plant"
            addPlant={addPlant}
            closeOverlay={() => setShowOverlay(false)}
          />
        )}
      </AnimatePresence>

      <PlantDeck
        plants={plants}
        handleKillPlant={handleKillPlant}
        buried={buried}
        undoKill={undoKill}
        finishKill={finishKill}
      />

      <footer>
        <NavLink to="/graveyard" id="graveyard-link" className="btn btn-secondary" end>Visit plant graveyard</NavLink>
      </footer>
    </div>
  );
}

export default Garden;
