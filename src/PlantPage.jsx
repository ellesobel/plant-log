import { useParams, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { NavLink, useNavigate } from 'react-router-dom';


import './PlantPage.css'
import backupImage from './assets/no_plant_pic.gif';

function PlantPage() {
    const { id } = useParams();
    const location = useLocation();
    const plantFromState = location.state?.plant;
    const [plantData, setPlantData] = useState(plantFromState || null);

    useEffect(() => {
        const cached = localStorage.getItem(`plant-${id}`);
        if (cached) {
            setPlantData(JSON.parse(cached));
            return;
        }

        async function fetchPlantDetails() {
            try {
                const response = await axios.get(
                    `https://perenual.com/api/v2/species/details/${id}?key=sk-Kpae681501237719310187`
                );
                setPlantData(response.data);
                localStorage.setItem(`plant-${id}`, JSON.stringify(response.data));
            } catch (error) {
                console.error("Error fetching plant details:", error);
            }
        }

        if (id) {
            fetchPlantDetails();
        }
    }, [id]);


    if (!plantData) {
        return <div className="plant-page">Loading plant details...</div>;
    }

    console.log("Plant Data:", plantData);
    return (
        <div className="plant-page">

            <img
                src={
                    !plantData.default_image?.original_url ||
                    plantData.default_image.original_url.includes('upgrade_access.jpg')
                        ? backupImage
                        : plantData.default_image.original_url
                }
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