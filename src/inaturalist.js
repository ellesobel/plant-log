import { readStored, store } from './storage';

// iNaturalist is free, needs no key, and its photo links don't expire.
// Only photos under a Creative Commons license are used, with their credit.

const API = 'https://api.inaturalist.org/v1/taxa';
const PLANTS = '47126'; // iNaturalist's id for the plant kingdom
const LICENSES = ['cc0', 'cc-by', 'cc-by-sa', 'cc-by-nc', 'cc-by-nc-sa'];

const requests = {};

const clean = (name) => name.toLowerCase().replace(/[×]/g, 'x').replace(/\s+/g, ' ').trim();

// "Acer japonicum 'Aconitifolium'" -> "Acer japonicum"
export function getSpeciesName(scientificName) {
  return (scientificName || '').replace(/\s*['"‘“].*$/, '').trim();
}

export function isCultivar(scientificName) {
  return /['"‘“]/.test(scientificName || '');
}

// iNaturalist's own attribution text isn't always in English.
function getCredit(photo) {
  const license = photo.license_code.toUpperCase().replace('-', ' ');
  return photo.attribution_name ? `${photo.attribution_name} (${license})` : photo.attribution;
}

async function getJson(url) {
  // fetch, not axios: the app's axios setup adds the Perenual key to requests.
  const response = await fetch(url);
  if (!response.ok) throw new Error(`iNaturalist answered ${response.status}`);
  return response.json();
}

async function lookUp(name) {
  const params = new URLSearchParams({ q: name, taxon_id: PLANTS, is_active: 'true', per_page: '10', locale: 'en' });
  const { results: matches } = await getJson(`${API}?${params}`);
  // Some animals share a name with a plant, e.g. Oenanthe is also a bird.
  const results = matches.filter((result) => result.iconic_taxon_name === 'Plantae');

  // Only accept an exact match on the scientific, former or common name.
  const wanted = clean(name);
  const taxon =
    results.find((result) => clean(result.name) === wanted) ||
    results.find((result) => [result.matched_term, result.preferred_common_name]
      .some((term) => term && clean(term) === wanted));
  if (!taxon) return null;

  const isUsable = (photo) => LICENSES.includes(photo?.license_code) && photo.medium_url;
  let photo = taxon.default_photo;
  if (!isUsable(photo)) {
    const details = await getJson(`${API}/${taxon.id}?locale=en`);
    photo = (details.results[0]?.taxon_photos || []).map((entry) => entry.photo).find(isUsable);
  }

  return photo
    ? { url: photo.medium_url, credit: getCredit(photo), link: `https://www.inaturalist.org/photos/${photo.id}` }
    : null;
}

export function findPhoto(name) {
  const storageKey = `inat-plant-${clean(name)}`;
  const saved = readStored(storageKey);
  if (saved) return Promise.resolve(saved.photo);

  if (!requests[storageKey]) {
    requests[storageKey] = lookUp(name).then((photo) => {
      store(storageKey, { photo });
      return photo;
    });
  }
  return requests[storageKey];
}
