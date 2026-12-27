import { useParams, useLocation, NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';

import QuickFacts from './Components/QuickFacts';
import './PlantPage.css'
import { fetchDetails, getSavedDetails } from './perenual';
import { toPhotoInfo, usePlantPhoto } from './usePlantPhoto';

function PlantPage() {
    const { id } = useParams();
    const location = useLocation();
    const plantFromState = location.state?.plant;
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

    // Until the details arrive, or if they aren't available for this plant,
    // use what was saved when it was added to the garden.
    const plantData = details || {
        id,
        common_name: plantFromState?.name,
        scientific_name: plantFromState?.scientificName && [plantFromState.scientificName],
        default_image: { medium_url: plantFromState?.imageUrl },
    };
    const photo = usePlantPhoto(toPhotoInfo(plantData));

    return (
        <div className="plant-page">

            <figure className="plant-photo">
                <img
                    src={photo.src.replace(/(inaturalist.*)\/medium\./, '$1/large.')}
                    onError={photo.onError}
                    alt={plantData.common_name || ''}
                />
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
                <div className='words-for-plants'>
                    <p className="description">{plantData.description}</p>

                    {loading
                        ? <p className="rating-text">Loading plant details...</p>
                        : <QuickFacts plant={plantData} />}
                </div>
                <div id="back-garden-btn">
                    <NavLink to="/garden" id="back-garden-link" end> Return to Garden </NavLink>
                </div>
            </div>
        </div>
    );
}

export default PlantPage;