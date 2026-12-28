import { useParams, useLocation, NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';

import GravestoneIcon from './Components/GravestoneIcon';
import PinnedNote from './Components/PinnedNote';
import PlantDiary from './Components/PlantDiary';
import QuickFacts from './Components/QuickFacts';
import Watering from './Components/Watering';
import './PlantPage.css'
import { formatLifespan } from './dates';
import { fetchDetails, getSavedDetails } from './perenual';
import { loadAllPlants, updatePlant } from './plants';
import { suggestDays } from './watering';
import { toPhotoInfo, usePlantPhoto } from './usePlantPhoto';

function PlantPage() {
    const { id } = useParams();
    const location = useLocation();
    const [plants, setPlants] = useState(loadAllPlants);
    // Which of your plants this is, or the first of its species after opening a bare link.
    const gardenPlant = plants.find(({ uid }) => uid === location.state?.plant?.uid)
        || plants.find((plant) => String(plant.id) === id);
    const savedPlant = gardenPlant || location.state?.plant;
    const isDead = Boolean(gardenPlant?.isDead);
    const [details, setDetails] = useState(() => getSavedDetails(id));
    const [loading, setLoading] = useState(!details);

    useEffect(() => {
        if (!loading) return;
        let active = true;
        fetchDetails(id)
            .then((response) => {
                if (active) setDetails(response);
            })
            .catch((error) => console.error("Error fetching plant details:", error))
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, [id, loading]);

    const change = (changes) => {
        updatePlant(gardenPlant.uid, changes);
        setPlants(loadAllPlants());
    };

    // Until the details arrive, or if they aren't available for this plant,
    // use what was saved when it was added to the garden.
    const plantData = details || {
        id,
        common_name: savedPlant?.name,
        scientific_name: savedPlant?.scientificName && [savedPlant.scientificName],
        default_image: { medium_url: savedPlant?.imageUrl },
    };
    const photo = usePlantPhoto(toPhotoInfo({ ...plantData, photoVariant: savedPlant?.photoVariant }));

    return (
        <div className={`plant-page ${isDead ? 'plant-page-dead' : ''}`}>

            <figure className="plant-photo">
                <NavLink to={isDead ? '/graveyard' : '/garden'} id="back-garden-link" className="btn btn-secondary" end>
                    {isDead ? 'Return to graveyard' : 'Return to garden'}
                </NavLink>
                <img
                    src={photo.src.replace(/(inaturalist.*)\/medium\./, '$1/large.')}
                    onError={photo.onError}
                    alt={plantData.common_name || ''}
                />
                {photo.fromPerenual && (
                    <figcaption>
                        Photo via Perenual
                        {plantData.default_image?.license_name && ` (${plantData.default_image.license_name})`}
                    </figcaption>
                )}
                {photo.credit && (
                    <figcaption>
                        Photo: {photo.credit}, via{' '}
                        <a href={photo.link} target="_blank" rel="noreferrer">iNaturalist</a>
                    </figcaption>
                )}
            </figure>
            <div className='plant-facts'>
                <h1 id="plant-name">{plantData.common_name}</h1>
                <h2 id="plant-scientific-name">{plantData.scientific_name}</h2>
                {isDead && (
                    <p className="plant-lifespan">
                        <GravestoneIcon />
                        {gardenPlant.deathDate ? formatLifespan(gardenPlant.date, gardenPlant.deathDate) : 'In the graveyard'}
                    </p>
                )}
                <div className='words-for-plants'>
                    {gardenPlant && (
                        <PinnedNote
                            key={gardenPlant.uid}
                            note={gardenPlant.details}
                            onSave={(note) => change({ details: note })}
                        />
                    )}
                    {gardenPlant && !isDead && !loading && (
                        <Watering
                            key={`water-${gardenPlant.uid}`}
                            plant={gardenPlant}
                            suggested={suggestDays(details)}
                            onSave={change}
                        />
                    )}
                    <p className="description">{plantData.description}</p>

                    {loading
                        ? <p className="rating-text">Loading plant details...</p>
                        : <QuickFacts plant={plantData} />}

                    {gardenPlant && <PlantDiary plant={gardenPlant} plants={plants} onDeath={() => setPlants(loadAllPlants())} />}
                </div>
            </div>
        </div>
    );
}

export default PlantPage;