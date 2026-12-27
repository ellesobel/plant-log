import { useParams, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';


import './PlantPage.css'
import { fetchDetails, getCachedDetails, hasPhoto, isExpired } from './plantDetails';
import backupImage from './assets/no_plant_pic.gif';

function PlantPage() {
    const { id } = useParams();
    const location = useLocation();
    const plantFromState = location.state?.plant;
    const [plantData, setPlantData] = useState(plantFromState || null);

    useEffect(() => {
        const cached = getCachedDetails(id);
        if (cached) {
            setPlantData(cached);
            // Saved facts stay good, but the photo link may need renewing.
            if (!isExpired(cached.default_image?.original_url)) return;
        }

        let active = true;
        fetchDetails(id)
            .then((details) => {
                if (active) setPlantData(details);
            })
            .catch((error) => console.error("Error fetching plant details:", error));
        return () => { active = false; };
    }, [id]);


    if (!plantData) {
        return <div className="plant-page">Loading plant details...</div>;
    }

    const photo = plantData.default_image?.original_url;
    return (
        <div className="plant-page">

            <img
                src={hasPhoto(photo) && !isExpired(photo) ? photo : backupImage}
                onError={(e) => {
                    e.currentTarget.src = backupImage;
                }}
                alt={plantData.common_name}
            />
            <div className='plant-facts'>
                <h1 id="plant-name">{plantData.common_name}</h1>
                <h2 id="plant-scientific-name">{plantData.scientific_name}</h2>
                <div className='words-for-plants'>
                    <p className="description">{plantData.description}</p>

                    <div className="plant-info">

                        <h3>Quick Facts:</h3>
                        {plantData.watering && plantData.watering.length > 0 && (
                            <p><strong>Watering:</strong> {plantData.watering}</p>
                        )}
                        {plantData.sunlight && plantData.sunlight.length > 0 && (
                            <p><strong>Sunlight:</strong> {plantData.sunlight.join(', ')}</p>
                        )}                        {plantData.maintenance && plantData.maintenance.length > 0 && (
                            <p><strong>Maintenance:</strong> {plantData.maintenance}</p>
                        )}
                        {plantData.attracts && plantData.attracts.length > 0 && (
                            <p><strong>Attracts:</strong> {plantData.attracts.join(', ')}</p>
                        )}
                        {plantData.type && plantData.type.length > 0 && (
                            <p><strong>Plant Type:</strong> {plantData.type}</p>
                        )}


                    </div>

                </div>
                <div id="back-garden-btn">
                    <NavLink to="/garden" id="back-garden-link" end> Return to Garden </NavLink>
                </div>
            </div>
        </div>
    );
}

export default PlantPage;