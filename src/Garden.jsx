import { useState, useEffect } from 'react';
import PlantDeck from './Components/PlantDeck';
import HomeLink from './Components/HomeLink';
import { getToday } from './dates';
import { saveEntry } from './diary';
import { loadPlants } from './plants';
import AddPlantOverlay from './Components/AddPlantOverlay';
import { NavLink } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import './Garden.css';

function Garden() {
  const [plants, setPlants] = useState(() => loadPlants('plants'));
  const [showOverlay, setShowOverlay] = useState(false);
  const [deadPlants, setDeadPlants] = useState(() => loadPlants('deadPlants'));

  useEffect(() => {
    localStorage.setItem('plants', JSON.stringify(plants));
  }, [plants]);

  useEffect(() => {
    localStorage.setItem('deadPlants', JSON.stringify(deadPlants));
  }, [deadPlants]);

  const addPlant = (newPlant) => {
    setPlants(prev => [...prev, newPlant]);
  };

  const handleKillPlant = (plantToKill) => {
    const deadPlant = { ...plantToKill, deathDate: getToday() };

    setPlants(prev => {
      const updatedPlants = prev.filter(p => p !== plantToKill);
      localStorage.setItem('plants', JSON.stringify(updatedPlants)); 
      return updatedPlants;
    });

    setDeadPlants(prev => {
      const updatedDeadPlants = [...prev, deadPlant];
      localStorage.setItem('deadPlants', JSON.stringify(updatedDeadPlants));
      return updatedDeadPlants;
    });

    saveEntry({
      plantUid: deadPlant.uid,
      plantName: deadPlant.name,
      date: deadPlant.deathDate,
      note: '',
      photo: null,
      died: true,
    }).catch((error) => console.error('Could not add the death to the diary:', error));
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

      <PlantDeck plants={plants} handleKillPlant={handleKillPlant} />

      <footer>
        <NavLink to="/graveyard" id="graveyard-link" className="btn btn-secondary" end>Visit plant graveyard</NavLink>
      </footer>
    </div>
  );
}

export default Garden;
