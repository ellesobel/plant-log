import axios from 'axios';
import { readStored, store } from './storage';

// The free Perenual plan allows 100 requests a day, so everything it returns is
// saved in the browser and reused.

const API = 'https://perenual.com/api/v2';
const KEY = 'sk-Kpae681501237719310187';
const SEARCH_LIFETIME = 30 * 24 * 60 * 60 * 1000; // 30 days
const EXPIRY_MARGIN = 5 * 60 * 1000;
const MAX_RESULTS = 6;
const MAX_SUGGESTIONS = 6;
const MIN_LETTERS = 3;
const ENOUGH = 3; // suggestions worth showing without asking for a better list

// The free plan only has details for the first 3000 plants.
export const hasFreeDetails = (id) => Number(id) <= 3000;

const cleanUp = (term) => term.trim().toLowerCase().replace(/\s+/g, ' ');

function getSavedList(query) {
  const saved = readStored(`list-${query}`);
  return saved && Date.now() - saved.savedAt < SEARCH_LIFETIME ? saved : null;
}

// One request renews the photo links of a whole list, which last a day.
const isFresh = (list) => !list.plants.some((plant) => isExpired(plant.default_image.medium_url));

// Lists being fetched, so searching while suggestions load shares the request.
const listRequests = {};

// Returns { plants, complete }: Perenual's first 30 matches, and whether that's all of them.
async function fetchList(query) {
  const saved = getSavedList(query);
  if (saved && isFresh(saved)) return saved;

  if (!listRequests[query]) {
    listRequests[query] = axios
      .get(`${API}/species-list`, { params: { key: KEY, q: query } })
      .then(({ data }) => {
        const plants = (data?.data || []).map((plant) => ({
          id: plant.id,
          common_name: plant.common_name,
          scientific_name: plant.scientific_name,
          default_image: { medium_url: plant.default_image?.medium_url },
        }));
        const list = { savedAt: Date.now(), plants, complete: data?.last_page === 1 };
        store(`list-${query}`, list);
        return list;
      })
      .finally(() => { delete listRequests[query]; });
  }
  try {
    return await listRequests[query];
  } catch (error) {
    if (saved) return saved; // better without some photos than not at all
    throw error;
  }
}

export async function searchPlants(term) {
  return (await fetchList(cleanUp(term))).plants.slice(0, MAX_RESULTS);
}

// Groups plants by common name, keeping names where a word starts with the query.
// Names that start with it come first.
function toSuggestions(plants, query) {
  const groups = new Map();
  plants.forEach((plant) => {
    const name = plant.common_name || '';
    const key = name.toLowerCase();
    if (!` ${key.replace(/[^\p{L}\p{N}']/gu, ' ')}`.includes(` ${query}`)) return;
    if (!groups.has(key)) groups.set(key, { name, plants: [] });
    groups.get(key).plants.push(plant);
  });
  const startsLate = ({ name }) => (name.toLowerCase().startsWith(query) ? 0 : 1);
  return [...groups.values()]
    .sort((a, b) => startsLate(a) - startsLate(b))
    .slice(0, MAX_SUGGESTIONS)
    .map((group) => ({ ...group, plants: group.plants.slice(0, MAX_RESULTS) }));
}

let suggestionsOff = false;

// Names to suggest for what's been typed so far. After "dai", "dais" and "daisy"
// are picked out of the same list, so a whole word usually takes one request.
export async function getSuggestions(term) {
  const query = cleanUp(term);
  if (query.length < MIN_LETTERS) return [];

  for (let length = query.length; length >= MIN_LETTERS; length--) {
    const list = getSavedList(query.slice(0, length));
    if (!list || !isFresh(list)) continue;
    const suggestions = toSuggestions(list.plants, query);
    if (list.complete || length === query.length || suggestions.length >= ENOUGH) return suggestions;
  }

  if (suggestionsOff) return [];
  try {
    return toSuggestions((await fetchList(query)).plants, query);
  } catch (error) {
    // Most likely out of requests for today. Searching still shows a message.
    console.warn('No suggestions:', error);
    suggestionsOff = true;
    return [];
  }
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
