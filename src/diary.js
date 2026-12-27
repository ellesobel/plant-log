// Diary entries live in IndexedDB, since photos are too big for localStorage.
// An entry: { id, plantUid, plantName, date, note, photo (a Blob or null),
// died (true if the plant died that day), createdAt }
import { loadPlants } from './plants';
import { store } from './storage';

const STORE = 'entries';
const MAX_PHOTO_SIZE = 1600; // pixels on the longest side

const finish = (request) => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

let opening;
function openDiary() {
  if (!opening) {
    opening = new Promise((resolve, reject) => {
      const request = indexedDB.open('plant-log-diary', 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    opening.catch(() => { opening = null; }); // try again next time
  }
  return opening;
}

// Runs `change` on the store and waits until it's really saved.
async function write(change) {
  const db = await openDiary();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite');
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
    change(transaction.objectStore(STORE));
  });
}

// Newest day first; on the same day, the latest one written first.
export async function getEntries() {
  const db = await openDiary();
  const entries = await finish(db.transaction(STORE).objectStore(STORE).getAll());
  return entries.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}

export async function saveEntry(entry) {
  await write((entries) => entries.put({
    ...entry,
    id: entry.id || crypto.randomUUID(),
    createdAt: entry.createdAt || Date.now(),
  }));
  navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear it
}

export const deleteEntry = (id) => write((entries) => entries.delete(id));

// Phone photos are huge, so keep a smaller JPEG copy.
export async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const scale = Math.min(1, MAX_PHOTO_SIZE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const photo = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!photo) throw new Error('Could not convert the photo');
    return photo;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const toDataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

// One file with the garden, the graveyard and every diary entry.
export async function createBackup() {
  const entries = [];
  for (const entry of await getEntries()) {
    entries.push({ ...entry, photo: entry.photo && await toDataUrl(entry.photo) });
  }
  const backup = {
    app: 'plant-log',
    plants: loadPlants('plants'),
    deadPlants: loadPlants('deadPlants'),
    entries,
  };
  return new Blob([JSON.stringify(backup)], { type: 'application/json' });
}

// Adds what's in the backup to what's already here, without removing anything.
export async function restoreBackup(file) {
  const backup = JSON.parse(await file.text());
  if (backup?.app !== 'plant-log' || !Array.isArray(backup.entries)) {
    throw new Error('Not a plant log backup');
  }

  const entries = [];
  for (const entry of backup.entries) {
    if (!entry.id || !entry.plantUid || typeof entry.date !== 'string') continue;
    const hasPhoto = entry.photo?.startsWith('data:image/');
    entries.push({ ...entry, photo: hasPhoto ? await (await fetch(entry.photo)).blob() : null });
  }
  const existing = new Set((await getEntries()).map((entry) => entry.id));
  await write((saved) => entries.forEach((entry) => {
    if (!existing.has(entry.id)) saved.put(entry);
  }));

  const plants = loadPlants('plants');
  const deadPlants = loadPlants('deadPlants');
  const known = new Set([...plants, ...deadPlants].map((plant) => plant.uid));
  const missing = (list) => (list || []).filter((plant) => plant.uid && !known.has(plant.uid));
  store('plants', [...plants, ...missing(backup.plants)]);
  store('deadPlants', [...deadPlants, ...missing(backup.deadPlants)]);
}
