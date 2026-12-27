import axios from 'axios';
import { readStored, store } from './storage';

// The free Perenual plan allows 100 requests a day, so everything it returns is
// saved in the browser and reused.

const API = 'https://perenual.com/api/v2';
const KEY = 'sk-Kpae681501237719310187';
const SEARCH_LIFETIME = 30 * 24 * 60 * 60 * 1000; // 30 days
const EXPIRY_MARGIN = 5 * 60 * 1000;
const MAX_RESULTS = 6;

// The free plan only has details for the first 3000 plants.
export const hasFreeDetails = (id) => Number(id) <= 3000;

export async function searchPlants(term) {
  const query = term.trim().toLowerCase().replace(/\s+/g, ' ');
  const storageKey = `search-${query}`;

  const saved = readStored(storageKey);
  if (saved && Date.now() - saved.savedAt < SEARCH_LIFETIME) return saved.plants;

  const response = await axios.get(`${API}/species-list`, { params: { key: KEY, q: query } });
  const plants = (response.data?.data || []).slice(0, MAX_RESULTS).map((plant) => ({
    id: plant.id,
    common_name: plant.common_name,
    scientific_name: plant.scientific_name,
    default_image: { medium_url: plant.default_image?.medium_url },
  }));

  store(storageKey, { savedAt: Date.now(), plants });
  return plants;
}

export function getSavedDetails(id) {
  return readStored(`plant-${id}`);
}

// Requests in progress or failed, so several cards for the same plant share one
// request, and a failed one isn't repeated until the page is reloaded.
const requests = {};

export function fetchDetails(id) {
  if (!requests[id]) {
    requests[id] = axios
      .get(`${API}/species/details/${id}`, { params: { key: KEY } })
      .then((response) => {
        store(`plant-${id}`, response.data);
        delete requests[id];
        return response.data;
      });
  }
  return requests[id];
}

// Perenual's photo links stop working 24 hours after they are issued.
export function isExpired(url) {
  const issued = url?.match(/X-Amz-Date=(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z/);
  const lifetime = url?.match(/X-Amz-Expires=(\d+)/);
  if (!issued || !lifetime) return false;

  const [year, month, day, hour, minute, second] = issued.slice(1).map(Number);
  const issuedAt = Date.UTC(year, month - 1, day, hour, minute, second);
  return Date.now() > issuedAt + Number(lifetime[1]) * 1000 - EXPIRY_MARGIN;
}

// Plants outside the free plan come with an "upgrade" picture, not a photo.
export function hasPhoto(url) {
  return /^https?:/.test(url || '') && !url.includes('upgrade_access.jpg');
}
