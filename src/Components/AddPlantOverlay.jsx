import { getToday } from '../dates';
import { useState, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LogPlantForm from './LogPlantForm';
import CloseButton from './CloseButton';
import FitText from './FitText';
import SearchBar from './SearchBar';
import './AddPlantOverlay.css'
import PlantPhoto from './PlantPhoto';
import { searchPlants } from '../perenual';
import { giveVariants, toPhotoInfo } from '../usePlantPhoto';


function AddPlantOverlay({ addPlant, closeOverlay }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPlant, setSelectedPlant] = useState(null);
  const [date, setDate] = useState(getToday); // today's date
  const [notes, setNotes] = useState('');

  const [message, setMessage] = useState('');
  const [searching, setSearching] = useState(false);
  const added = useRef(false);

  const latestSearch = useRef(0);

  // A suggestion comes with its plants, so there's nothing to look up.
  const showPlants = (plants) => {
    latestSearch.current++;
    setSearching(false);
    setMessage('');
    setSearchResults(giveVariants(plants));
  };

  const handleSearch = async (term) => {
    if (searching || !term.trim()) return;
    const search = ++latestSearch.current;
    setSearching(true);
    setMessage('');
    try {
      const plants = await searchPlants(term);
      if (search !== latestSearch.current) return; // a suggestion was picked meanwhile
      setSearchResults(giveVariants(plants));
      if (plants.length === 0) setMessage("No plants found. Try a new search!");
    } catch (error) {
      console.error("Error fetching plant data:", error);
      if (search !== latestSearch.current) return;
      setSearchResults([]);
      setMessage("Something went wrong with the search. Please try again in a bit.");
    } finally {
      if (search === latestSearch.current) setSearching(false);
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
      uid: crypto.randomUUID(),
      name: selectedPlant.common_name,
      id: selectedPlant.id,
      scientificName: selectedPlant.scientific_name?.[0],
      imageUrl: selectedPlant.default_image?.medium_url,
      photoVariant: selectedPlant.photoVariant,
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
      transition={{ duration: 0.15 }}
    >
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
            <CloseButton onClick={closeOverlay} />
            <SearchBar term={searchTerm} setTerm={setSearchTerm} onSearch={handleSearch} onPick={showPlants} />
            <div className='search-results-wrapper'>
              <div role="status">
                {message && (
                  <motion.p
                    className="search-message"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.15 }}
                  >
                    {message}
                  </motion.p>
                )}
              </div>
              <div className="search-results">
                {searchResults.map((plant) => (
                  <motion.button
                    key={plant.id}
                    type="button"
                    className="plant-result"
                    aria-label={`Select ${plant.common_name}`}
                    onClick={() => handleSelectPlant(plant)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.15 }}
                  >
                    <PlantPhoto plant={toPhotoInfo(plant)} alt="" renew={false} />
                    <div className="plant-result-caption">
                      <FitText as="h4" className="plant-result-name" maxSize={20} minSize={13} maxHeight={46}>{plant.common_name}</FitText>
                      {plant.scientific_name?.[0] && (
                        <FitText as="i" maxSize={14} minSize={11} maxHeight={18}>{plant.scientific_name[0]}</FitText>
                      )}
                    </div>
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
            close={closeOverlay}
            goBack={() => setSelectedPlant(null)}
          />
        )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default AddPlantOverlay;
