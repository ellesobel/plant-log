import { useCallback, useEffect, useState } from 'react';
import { deleteEntry, getEntries, saveEntry } from './diary';
import { markDead } from './plants';

// entries is null until they've loaded.
export function useDiary() {
  const [entries, setEntries] = useState(null);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(async () => {
    try {
      setEntries(await getEntries());
      setFailed(false);
    } catch (error) {
      console.error('Could not open the diary:', error);
      setFailed(true);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  return {
    entries,
    failed,
    reload,
    save: async (entry) => {
      if (entry.died) markDead(entry.plantUid, entry.date);
      await saveEntry(entry);
      await reload();
    },
    remove: async (id) => { await deleteEntry(id); await reload(); },
  };
}
