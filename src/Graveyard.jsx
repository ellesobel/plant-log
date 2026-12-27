import './Garden.css';
import './Graveyard.css';

import { useState, useEffect } from 'react';
import PlantDeck from './Components/PlantDeck';
import { NavLink, useNavigate } from 'react-router-dom';


function Graveyard() {
    const [deadPlants, setDeadPlants] = useState([]);

    const navigate = useNavigate();

    useEffect(() => {
        const storedDeadPlants = localStorage.getItem('deadPlants');
        if (storedDeadPlants) {
            setDeadPlants(JSON.parse(storedDeadPlants));
        }
    }, []);

    useEffect(() => {
        const link = document.getElementById('garden-link');
        if (link) {
            link.addEventListener('click', function (e) {
                e.preventDefault();
                const graveyard = document.getElementById('graveyard');
                graveyard.classList.add('fade-out');
                setTimeout(() => {
                    navigate('/garden');
                }, 500);

            });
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
            <button id="return-garden-btn">
                <NavLink to="/garden" end id="garden-link">
                    Return to Garden
                </NavLink>
            </button>

            <PlantDeck plants={deadPlants} isDead={true} />



        </div>
    );
}

export default Graveyard;
