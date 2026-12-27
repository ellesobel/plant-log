import { motion } from 'framer-motion';
import "./LogPlantForm.css"
import CloseButton from './CloseButton';
import FitText from './FitText';
import PlantPhoto from './PlantPhoto';
import { toPhotoInfo } from '../usePlantPhoto';

function LogPlantForm({ selectedPlant, date, setDate, notes, setNotes, handleAddPlant, goBack, close }) {
  return (
    <motion.div
      className="log-plant-form"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
    >
      <div className="log-plant-top">
        <button type="button" onClick={goBack} id="back" className="btn btn-secondary btn-small">← Back to search</button>
        <CloseButton onClick={close} />
      </div>
      <div className="log-plant-columns">
        <div className="log-plant-photo">
          <PlantPhoto plant={toPhotoInfo(selectedPlant)} renew={false} />
        </div>
        <div className="log-plant-fields">
          <div>
            <FitText as="h2" maxSize={30} minSize={18} maxHeight={74}>{selectedPlant.common_name}</FitText>
            <i>{selectedPlant.scientific_name}</i>
          </div>
          <label>
            Date
            <input
              id="date-input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>

          <label>
            Pinned note
            <textarea
              rows="5"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <button type="button" onClick={handleAddPlant} id="add-plant" className="btn">Add to garden</button>
        </div>
      </div>
    </motion.div>
  );
}

export default LogPlantForm;
