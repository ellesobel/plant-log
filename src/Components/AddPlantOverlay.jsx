import { useState } from 'react';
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

  const handleSearch = async (e) => {
    e.preventDefault();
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
        alert("No plants with this name, try again.");
      } else {
        setSearchResults(validPlants.slice(0, 6));
      }
    } catch (error) {
      console.error("Error fetching plant data:", error);
    }

  };

  const handleSelectPlant = (plant) => {
    setSelectedPlant(plant);
  };

  const handleAddPlant = () => {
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
    <div className="overlay">
      <button className="close-button" onClick={closeOverlay}>X</button>

      <div className="search-box">
        {!selectedPlant ? (
          <>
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
              <div className="search-results">
                {searchResults.map((plant) => (
                  <div key={plant.id} className="plant-result">
                    {
                      (plant.default_image?.medium_url?.includes('upgrade_access.jpg'))
                        ? <img src={backupImage} alt={plant.common_name}></img>
                        : <img src={plant.default_image?.medium_url} alt={plant.common_name} />
                    }
                    <FitText maxSize={20} minSize={13} maxHeight={70}>{plant.common_name}</FitText>
                    <button id="choose-plant" onClick={() => handleSelectPlant(plant)}>SELECT</button>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <LogPlantForm
            selectedPlant={selectedPlant}
            date={date}
            setDate={setDate}
            notes={notes}
            setNotes={setNotes}
            handleAddPlant={handleAddPlant}
            goBack={() => setSelectedPlant(null)}
          />
        )}
      </div>
    </div>
  );
}

export default AddPlantOverlay;
