import { useEffect, useState } from 'react';
import { findPhoto, getSpeciesName, isCultivar } from './inaturalist';
import { fetchDetails, getSavedDetails, hasPhoto, isExpired } from './perenual';
import backupImage from './assets/no_plant_pic.gif';

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const PLACEHOLDER = { url: backupImage };

const usable = (url) => (hasPhoto(url) && !isExpired(url) ? { url } : null);

// Turns a plant as Perenual describes it into what usePlantPhoto needs.
export function toPhotoInfo(plant) {
  return {
    id: plant.id,
    name: plant.common_name,
    scientificName: plant.scientific_name?.[0],
    perenualUrl: plant.default_image?.medium_url,
  };
}

// The places to look for a photo, in order. iNaturalist only knows species, so
// for a cultivar Perenual's photo of that exact variety comes first.
function getSources({ id, name, scientificName, perenualUrl, renew }) {
  const latinName = scientificName || getSavedDetails(id)?.scientific_name?.[0];

  const iNaturalist = () => findPhoto(getSpeciesName(latinName) || name);
  const perenual = async () => {
    if (!hasPhoto(perenualUrl)) return null;
    const saved = usable(perenualUrl) || usable(getSavedDetails(id)?.default_image?.medium_url);
    if (saved || !renew) return saved;
    return usable((await fetchDetails(id)).default_image?.medium_url);
  };

  return isCultivar(latinName) ? [perenual, iNaturalist] : [iNaturalist, perenual];
}

// Returns { src, credit, link, onError } for a plant's <img>.
// renew: whether an expired Perenual link is worth a request for a new one.
export function usePlantPhoto({ id, name, scientificName, perenualUrl, renew = true }) {
  const [photo, setPhoto] = useState(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!name && !scientificName) return;
    let active = true;

    (async () => {
      const sources = getSources({ id, name, scientificName, perenualUrl, renew });
      for (let i = step; i < sources.length; i++) {
        const found = await sources[i]().catch((error) => {
          console.warn(`No photo for ${name}:`, error);
          return null;
        });
        if (!active) return;
        if (found) {
          setPhoto({ ...found, step: i });
          return;
        }
      }
      setPhoto(PLACEHOLDER);
    })();

    return () => { active = false; };
  }, [id, name, scientificName, perenualUrl, renew, step]);

  return {
    src: photo?.url || BLANK,
    credit: photo?.credit,
    link: photo?.link,
    onError: () => {
      if (photo?.step !== undefined) setStep(photo.step + 1); // try the next source
    },
  };
}
