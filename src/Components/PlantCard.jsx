import './PlantCard.css';
import { useState, useEffect } from 'react';
import React from "react";
import ReactCardFlip from 'react-card-flip';
import { Link } from 'react-router-dom';


import backupImage from '../assets/no_plant_pic.gif';



function PlantCard({ plant, handleKillPlant, isDead = false }) {
  const [flipped, setFlipped] = useState(false);

  const toggleFlip = () => {
    setFlipped(!flipped);
  };

  const killPlant = () => {
    handleKillPlant(plant);
  };

  return (
    <ReactCardFlip isFlipped={flipped} flipDirection="horizontal" id="card-to-flip">
      <div className='card-front'>
        <button onClick={toggleFlip} className="card-front-content">
          <h4 className="flip-label">{plant.name}</h4>
          <img src={
            !plant.imageUrl ||
              plant.imageUrl === "https://perenual.com/storage/image/upgrade_access.jpg"
              ? backupImage
              : plant.imageUrl
          }
            alt={plant.name} className="plant-image" />
        </button>
      </div>

      <div className='card-back'>
        <button onClick={toggleFlip}>
          <div className="plant-card">
            <h3 className="plant-name">{plant.name}</h3>
            <h4 className="plant-date">Date Acquired: {plant.date}</h4>
            <p className="plant-details"><strong>Notes: </strong> {plant.details}</p>
            <Link to={`/plants/${plant.id}`}   state={{ plant }}>
              <button
                id="more-details"
                style={isDead ? { marginBottom: "20px" } : {}}>
                Learn More
              </button>
            </Link>

            {!isDead && (
              <button id="kill-plant-btn" onClick={killPlant}>
                <h5>Add to Graveyard</h5>
              </button>
            )}

          </div>
        </button>

      </div>
    </ReactCardFlip>
  );
}

export default PlantCard;
