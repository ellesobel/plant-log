import './Garden.css';
import './Graveyard.css';

import { useState, useEffect } from 'react';
import PlantDeck from './Components/PlantDeck';
import { NavLink } from 'react-router-dom';


function Graveyard() {
    const [deadPlants, setDeadPlants] = useState([]);

    useEffect(() => {
        const storedDeadPlants = localStorage.getItem('deadPlants');
        if (storedDeadPlants) {
            setDeadPlants(JSON.parse(storedDeadPlants));
        }
    }, []);

    return (
        <div className="graveyard" id="graveyard">
            <nav>
                <NavLink to="/" end>
                    <img className="home-btn" src="https://gallery.yopriceville.com/downloadfullsize/send/26155" alt="leaf"></img>
                    <span id="letter-h">H</span>
                    <span id="letter-o">O</span>
                    <span id="letter-m">M</span>
                    <span id="letter-e">E</span>
                </NavLink>
            </nav>

            <h1>My Plant Graveyard</h1>
            <NavLink to="/garden" end id="return-garden-btn">
                Return to Garden
            </NavLink>

            <PlantDeck plants={deadPlants} isDead={true} />



        </div>
    );
}

export default Graveyard;
