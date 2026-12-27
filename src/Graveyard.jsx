import './Garden.css';
import './Graveyard.css';

import { useState } from 'react';
import PlantDeck from './Components/PlantDeck';
import HomeLink from './Components/HomeLink';
import { loadPlants } from './plants';
import { NavLink } from 'react-router-dom';


function Graveyard() {
    const [deadPlants] = useState(() => loadPlants('deadPlants'));

    return (
        <div className="graveyard" id="graveyard">
            <HomeLink />

            <h1>My Plant Graveyard</h1>
            <NavLink to="/garden" end id="return-garden-btn" className="btn btn-secondary">
                Return to garden
            </NavLink>

            <PlantDeck plants={deadPlants} isDead={true} />



        </div>
    );
}

export default Graveyard;
