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
