import './PlantDeck.css'
import PlantCard from "./PlantCard";

function PlantDeck({ plants, handleKillPlant, isDead = false }) {
  return (
    <div className="plant-deck">
      {plants.map((plant, index) => (
        <PlantCard
          key={index}
          plant={plant}
          handleKillPlant={handleKillPlant}
          isDead={isDead}
        />
      ))}
    </div>
  );
}

export default PlantDeck;
