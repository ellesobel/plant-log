import { useEffect, useState } from 'react';
import { findPhoto, getSpeciesName } from './inaturalist';
import { fetchDetails, getSavedDetails, hasPhoto, isExpired } from './perenual';
import backupImage from './assets/no_plant_pic.gif';

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const PLACEHOLDER = { url: backupImage };

const usable = (url) => (hasPhoto(url) && !isExpired(url) ? { url, fromPerenual: true } : null);

// Turns a plant as Perenual describes it into what usePlantPhoto needs.
export function toPhotoInfo(plant) {
  return {
    id: plant.id,
    name: plant.common_name,
    scientificName: plant.scientific_name?.[0],
    perenualUrl: plant.default_image?.medium_url,
    photoVariant: plant.photoVariant,
  };
}

// The places to look for a photo, in order: Perenual's own photo of this exact
// plant if there is one, then iNaturalist, which only knows the species.
function getSources({ id, name, scientificName, perenualUrl, photoVariant, renew }) {
  const latinName = scientificName || getSavedDetails(id)?.scientific_name?.[0];

  const perenual = async () => {
    if (!hasPhoto(perenualUrl)) return null;
    const saved = usable(perenualUrl) || usable(getSavedDetails(id)?.default_image?.medium_url);
    if (saved || !renew) return saved;
    return usable((await fetchDetails(id)).default_image?.medium_url);
  };
  const iNaturalist = () => findPhoto(getSpeciesName(latinName) || name, photoVariant);

  return [perenual, iNaturalist];
}

// Returns { src, fromPerenual, credit, link, onError } for a plant's <img>.
// renew: whether an expired Perenual link is worth a request for a new one.
export function usePlantPhoto({ id, name, scientificName, perenualUrl, photoVariant, renew = true }) {
  const [photo, setPhoto] = useState(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!name && !scientificName) return;
    let active = true;

    (async () => {
      const sources = getSources({ id, name, scientificName, perenualUrl, photoVariant, renew });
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
  }, [id, name, scientificName, perenualUrl, photoVariant, renew, step]);

  return {
    src: photo?.url || BLANK,
    fromPerenual: photo?.fromPerenual,
    credit: photo?.credit,
    link: photo?.link,
    onError: () => {
      if (photo?.step !== undefined) setStep(photo.step + 1); // try the next source
    },
  };
}

// Numbers plants of the same species, so that they get different photos.
export function giveVariants(plants) {
  const seen = {};
  return plants.map((plant) => {
    const species = getSpeciesName(plant.scientific_name?.[0]) || plant.common_name;
    seen[species] = (seen[species] ?? -1) + 1;
    return { ...plant, photoVariant: seen[species] };
  });
}
