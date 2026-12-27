import { motion } from 'framer-motion';
import "./LogPlantForm.css"
import backupImage from '../assets/no_plant_pic.gif';

function LogPlantForm({ selectedPlant, date, setDate, notes, setNotes, handleAddPlant, goBack }) {
  return (
    <motion.div
      className="log-plant-form"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <button onClick={goBack} id="back">← Back</button>
      <div className="overlay-content">
        <div id="left-side">
          {
            (selectedPlant.default_image?.medium_url?.includes('upgrade_access.jpg'))
              ? <img src={backupImage} alt={selectedPlant.common_name}></img>
              : <img src={selectedPlant.default_image?.medium_url} alt={selectedPlant.common_name} />
          }
        </div>
        <div id="right-side">
          <div id="name-of-plant">
            <h2>{selectedPlant.common_name}</h2>
            <h3>{selectedPlant.scientific_name}</h3>
          </div>
          <label>
            Date:
            <input
              id="date-input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>

          <label>
            Notes:
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
        </div>
      </div>
      <button onClick={handleAddPlant} id="add-plant">Add Plant to Garden</button>
    </motion.div>
  );
}

export default LogPlantForm;
