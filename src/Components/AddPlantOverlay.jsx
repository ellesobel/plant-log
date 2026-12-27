import { useState, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import axios from 'axios';
import LogPlantForm from './LogPlantForm';
import FitText from './FitText';
import './AddPlantOverlay.css'
import backupImage from '../assets/no_plant_pic.gif';


function AddPlantOverlay({ addPlant, closeOverlay }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPlant, setSelectedPlant] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().substr(0, 10)); // today's date
  const [notes, setNotes] = useState('');

  const [message, setMessage] = useState('');
  const [searching, setSearching] = useState(false);
  const added = useRef(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searching) return;
    setSearching(true);
    setMessage('');
    try {
      const response = await axios.get(
        `https://perenual.com/api/v2/species-list?key=sk-Kpae681501237719310187&q=${searchTerm}`
      );

      const allResults = response.data?.data || [];

      const validPlants = allResults.filter(
        (plant) => plant.default_image && plant.default_image.medium_url
      );

      if (validPlants.length === 0) {
        setSearchResults([]);
        setMessage("No plants found. Try a new search!");
      } else {
        setSearchResults(validPlants.slice(0, 6));
      }
    } catch (error) {
      console.error("Error fetching plant data:", error);
      setSearchResults([]);
      setMessage("Something went wrong with the search. Please try again in a bit.");
    } finally {
      setSearching(false);
    }

  };

  const handleSelectPlant = (plant) => {
    setSelectedPlant(plant);
  };

  const handleAddPlant = () => {
    // The form stays on screen while it fades out, so ignore extra clicks.
    if (added.current) return;
    added.current = true;

    const newPlant = {
      name: selectedPlant.common_name,
      id: selectedPlant.id,
      imageUrl:
        selectedPlant.default_image?.medium_url?.includes('upgrade_access.jpg')
          ? backupImage
          : selectedPlant.default_image?.medium_url,

      date: date,
      details: notes,
    };

    addPlant(newPlant);
    closeOverlay();
  };

  return (
    <motion.div
      className={`overlay ${searching ? 'searching' : ''}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <button className="close-button" onClick={closeOverlay}>X</button>

      <div className="search-box">
        <AnimatePresence mode="wait" initial={false}>
        {!selectedPlant ? (
          <motion.div
            key="search"
            className="search-step"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <form id="search-container" onSubmit={handleSearch}>
              <input
                id="search-form"
                type="text"
                placeholder="Search for a plant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button id="search-btn" type="submit">Search</button>
            </form>
            <div className='search-results-wrapper'>
              <div role="status">
                {message && (
                  <motion.p
                    className="search-message"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  >
                    {message}
                  </motion.p>
                )}
              </div>
              <div className="search-results">
                {searchResults.map((plant, index) => (
                  <motion.button
                    key={plant.id}
                    type="button"
                    className="plant-result"
                    aria-label={`Select ${plant.common_name}`}
                    onClick={() => handleSelectPlant(plant)}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05, ease: 'easeOut' }}
                  >
                    {
                      (plant.default_image?.medium_url?.includes('upgrade_access.jpg'))
                        ? <img src={backupImage} alt={plant.common_name}></img>
                        : <img src={plant.default_image?.medium_url} alt={plant.common_name} />
                    }
                    <FitText as="span" className="plant-result-name" maxSize={20} minSize={13} maxHeight={70}>{plant.common_name}</FitText>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <LogPlantForm
            key="form"
            selectedPlant={selectedPlant}
            date={date}
            setDate={setDate}
            notes={notes}
            setNotes={setNotes}
            handleAddPlant={handleAddPlant}
            goBack={() => setSelectedPlant(null)}
          />
        )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default AddPlantOverlay;
