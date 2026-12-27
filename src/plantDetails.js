import { useEffect, useState } from 'react';
import axios from 'axios';
import backupImage from './assets/no_plant_pic.gif';

// Perenual's photo links stop working 24 hours after they are issued, so a
// saved link has to be swapped for a new one once it gets too old.

const EXPIRY_MARGIN = 5 * 60 * 1000;

export function isExpired(url) {
  const issued = url?.match(/X-Amz-Date=(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z/);
  const lifetime = url?.match(/X-Amz-Expires=(\d+)/);
  if (!issued || !lifetime) return false;

  const [year, month, day, hour, minute, second] = issued.slice(1).map(Number);
  const issuedAt = Date.UTC(year, month - 1, day, hour, minute, second);
  return Date.now() > issuedAt + Number(lifetime[1]) * 1000 - EXPIRY_MARGIN;
}

export function hasPhoto(url) {
  return Boolean(url) && !url.includes('upgrade_access.jpg');
}

export function getCachedDetails(id) {
  try {
    return JSON.parse(localStorage.getItem(`plant-${id}`));
  } catch {
    return null;
  }
}

// Requests in progress or failed, so several cards for the same plant share one
// request, and a failed one isn't repeated until the page is reloaded.
const requests = {};

export function fetchDetails(id) {
  if (!requests[id]) {
    requests[id] = axios
      .get(`https://perenual.com/api/v2/species/details/${id}?key=sk-Kpae681501237719310187`)
      .then((response) => {
        localStorage.setItem(`plant-${id}`, JSON.stringify(response.data));
        delete requests[id];
        return response.data;
      });
  }
  return requests[id];
}

// Returns a photo that works right now, plus an onError handler for the <img>.
export function usePlantPhoto(id, savedUrl) {
  const [src, setSrc] = useState(() => {
    if (!hasPhoto(savedUrl)) return backupImage;
    if (!isExpired(savedUrl)) return savedUrl;
    const cachedUrl = getCachedDetails(id)?.default_image?.medium_url;
    return hasPhoto(cachedUrl) && !isExpired(cachedUrl) ? cachedUrl : null;
  });

  useEffect(() => {
    if (src !== null) return;
    let active = true;
    fetchDetails(id)
      .then((details) => {
        const freshUrl = details.default_image?.medium_url;
        if (active) setSrc(hasPhoto(freshUrl) ? freshUrl : backupImage);
      })
      .catch((error) => {
        console.error("Error refreshing plant photo:", error);
        if (active) setSrc(backupImage);
      });
    return () => { active = false; };
  }, [id, src]);

  return [src ?? backupImage, () => setSrc(backupImage)];
}
