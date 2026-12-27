import { readStored, store } from './storage';

// iNaturalist is free, needs no key, and its photo links don't expire.
// Only photos under a Creative Commons license are used, with their credit.

const API = 'https://api.inaturalist.org/v1';
const PLANTS = '47126'; // iNaturalist's id for the plant kingdom
const LICENSES = ['cc0', 'cc-by', 'cc-by-sa', 'cc-by-nc', 'cc-by-nc-sa'];

const ENOUGH_PHOTOS = 6; // as many as a search shows

const requests = {};

const clean = (name) => name.toLowerCase().replace(/[×]/g, 'x').replace(/\s+/g, ' ').trim();

// "Acer japonicum 'Aconitifolium'" -> "Acer japonicum"
export function getSpeciesName(scientificName) {
  return (scientificName || '')
    .replace(/\s*['"‘“(].*$/, '')
    .replace(/\s+[A-Z]{2,}\b.*$/, '') // trade names: "Bellis perennis BELLISSIMA RED"
    .trim();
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

const isUsable = (photo) => LICENSES.includes(photo?.license_code) && photo.medium_url;

const toPhoto = (photo) => ({
  url: photo.medium_url,
  credit: getCredit(photo),
  link: `https://www.inaturalist.org/photos/${photo.id}`,
});

async function findTaxon(name) {
  const params = new URLSearchParams({ q: name, taxon_id: PLANTS, is_active: 'true', per_page: '10', locale: 'en' });
  const { results: matches } = await getJson(`${API}/taxa?${params}`);
  // Some animals share a name with a plant, e.g. Oenanthe is also a bird.
  const results = matches.filter((result) => result.iconic_taxon_name === 'Plantae');

  // Only accept an exact match on the scientific, former or common name.
  const wanted = clean(name);
  return results.find((result) => clean(result.name) === wanted) ||
    results.find((result) => [result.matched_term, result.preferred_common_name]
      .some((term) => term && clean(term) === wanted));
}

async function getTaxonPhotos(taxonId) {
  const details = await getJson(`${API}/taxa/${taxonId}?locale=en`);
  return (details.results[0]?.taxon_photos || []).map((entry) => entry.photo).filter(isUsable);
}

async function lookUp(name) {
  const taxon = await findTaxon(name);
  if (!taxon) return null;

  let photo = taxon.default_photo;
  if (!isUsable(photo)) [photo] = await getTaxonPhotos(taxon.id);
  return photo ? toPhoto(photo) : null;
}

// Several different photos of a plant, topped up with people's best-liked sightings.
async function lookUpMore(name) {
  const taxon = await findTaxon(name);
  if (!taxon) return [];

  const photos = [taxon.default_photo, ...await getTaxonPhotos(taxon.id)].filter(isUsable).map(toPhoto);
  if (photos.length <= ENOUGH_PHOTOS) {
    const params = new URLSearchParams({
      taxon_id: taxon.id,
      photo_license: LICENSES.join(','),
      order_by: 'votes',
      per_page: '20',
    });
    const { results } = await getJson(`${API}/observations?${params}`);
    results.forEach(({ user, photos: [photo] }) => {
      if (!LICENSES.includes(photo?.license_code) || !photo.url) return;
      photos.push(toPhoto({
        ...photo,
        medium_url: photo.url.replace('/square.', '/medium.'),
        attribution_name: user?.name || user?.login,
      }));
    });
  }
  return [...new Map(photos.map((photo) => [photo.url, photo])).values()].slice(0, 12);
}

// Looks something up once, then reuses the saved answer.
function saved(storageKey, find) {
  const answer = readStored(storageKey);
  if (answer) return Promise.resolve(answer.photo);

  if (!requests[storageKey]) {
    requests[storageKey] = find().then((photo) => {
      store(storageKey, { photo });
      return photo;
    });
  }
  return requests[storageKey];
}

// variant: 0 for the plant's main photo, 1 and up for different ones. It lets
// varieties of the same species, which iNaturalist doesn't tell apart, look different.
export async function findPhoto(name, variant = 0) {
  if (variant > 0) {
    const photos = await saved(`inat-more-${clean(name)}`, () => lookUpMore(name));
    if (photos.length > 0) return photos[variant % photos.length];
  }
  return saved(`inat-plant-${clean(name)}`, () => lookUp(name));
}
