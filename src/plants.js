import { readStored, store } from './storage';

// Reads 'plants' or 'deadPlants'. Every plant gets its own uid, because `id` is
// the species: two hawthorns share it, but shouldn't share a diary.
export function loadPlants(key) {
  const plants = readStored(key) || [];
  if (plants.every((plant) => plant.uid)) return plants;

  const withUids = plants.map((plant) => ({ ...plant, uid: plant.uid || crypto.randomUUID() }));
  store(key, withUids);
  return withUids;
}

export function loadAllPlants() {
  return [
    ...loadPlants('plants'),
    ...loadPlants('deadPlants').map((plant) => ({ ...plant, isDead: true })),
  ];
}

// Moves a plant to the graveyard, or corrects the date if it's already there.
export function markDead(uid, deathDate) {
  const plants = loadPlants('plants');
  const deadPlants = loadPlants('deadPlants');
  const plant = plants.find((p) => p.uid === uid);

  // Saved to the graveyard first, so a full browser can't lose the plant.
  // (This throws if there's no space, unlike store.)
  localStorage.setItem('deadPlants', JSON.stringify(plant
    ? [...deadPlants, { ...plant, deathDate }]
    : deadPlants.map((p) => (p.uid === uid ? { ...p, deathDate } : p))));
  localStorage.setItem('plants', JSON.stringify(plants.filter((p) => p.uid !== uid)));
}

// Takes a plant back out of the graveyard. Throws if there's no space.
export function revive(uid) {
  const deadPlants = loadPlants('deadPlants');
  const deadPlant = deadPlants.find((p) => p.uid === uid);
  if (!deadPlant) return;

  const plant = { ...deadPlant };
  delete plant.deathDate;
  localStorage.setItem('plants', JSON.stringify([...loadPlants('plants'), plant]));
  localStorage.setItem('deadPlants', JSON.stringify(deadPlants.filter((p) => p.uid !== uid)));
}

// Changes a plant's pinned note or watering, wherever the plant is.
// Throws if there's no space.
export function updatePlant(uid, changes) {
  for (const key of ['plants', 'deadPlants']) {
    const plants = loadPlants(key);
    if (!plants.some((plant) => plant.uid === uid)) continue;
    localStorage.setItem(key, JSON.stringify(
      plants.map((plant) => (plant.uid === uid ? { ...plant, ...changes } : plant)),
    ));
  }
}
