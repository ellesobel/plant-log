import { useState, useEffect } from 'react';
import PlantDeck from './Components/PlantDeck';
import AddPlantOverlay from './Components/AddPlantOverlay';
import { NavLink, useNavigate } from 'react-router-dom';
import './Garden.css';

function Garden() {
  const [plants, setPlants] = useState([]);
  const [showOverlay, setShowOverlay] = useState(false);
  const [deadPlants, setDeadPlants] = useState([]);

  const navigate = useNavigate();


  useEffect(() => {
    const storedPlants = localStorage.getItem('plants');
    const storedDeadPlants = localStorage.getItem('deadPlants');

    if (storedPlants) {
      setPlants(JSON.parse(storedPlants));
    }

    if (storedDeadPlants) {
      setDeadPlants(JSON.parse(storedDeadPlants));
    }
  }, []);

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
    const today = new Date().toISOString().split("T")[0];

    const updatedPlant = {
      ...plantToKill,
      date: `${plantToKill.date}-${today}`,
    };

    setPlants(prev => {
      const updatedPlants = prev.filter(p => p !== plantToKill);
      localStorage.setItem('plants', JSON.stringify(updatedPlants)); 
      return updatedPlants;
    });

    setDeadPlants(prev => {
      const updatedDeadPlants = [...prev, plantToKill];
      localStorage.setItem('deadPlants', JSON.stringify(updatedDeadPlants));
      return updatedDeadPlants;
    });
  };

  useEffect(() => {
    const link = document.getElementById('graveyard-link');
    if (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        const garden = document.getElementById('garden');
        garden.classList.add('fade-out');
        setTimeout(() => {
          navigate('/graveyard');
        }, 500);

      });
    }
  }, []);


  return (
    <div className="garden" id="garden">
      <nav>
        <NavLink to="/" end>
          <img className="home-btn" src="https://gallery.yopriceville.com/downloadfullsize/send/26155" alt="leaf"></img>
          <span id="letter-h">H</span>
          <span id="letter-o">O</span>
          <span id="letter-m">M</span>
          <span id="letter-e">E</span>
        </NavLink>
      </nav>

      <h1>My Garden</h1>
      <h2 id="slogan">Track your plants, note their needs, watch them thrive</h2>

      <button id="new-plant-btn" onClick={() => setShowOverlay(true)}>
        Log New Plant
      </button>

      {showOverlay && (
        <AddPlantOverlay
          addPlant={addPlant}
          closeOverlay={() => setShowOverlay(false)}
        />
      )}

      <PlantDeck plants={plants} handleKillPlant={handleKillPlant} />

      <footer>
        <NavLink to="/graveyard" id="graveyard-link" end> Visit Plant Graveyard </NavLink>
      </footer>
    </div>
  );
}

export default Garden;
