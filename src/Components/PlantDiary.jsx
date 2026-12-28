import './PlantDiary.css';
import { useState } from 'react';

import { useDiary } from '../useDiary';
import EntryDialog from './EntryDialog';
import EntryWall from './EntryWall';
import ThenAndNow from './ThenAndNow';

// One plant's entries, for its details page, and how it has grown.
function PlantDiary({ plant, plants, onDeath }) {
  const { entries, failed, save, remove } = useDiary();
  const [open, setOpen] = useState(null);
  const ownEntries = entries?.filter(({ plantUid }) => plantUid === plant.uid);

  // Entries are sorted newest first.
  const withPhotos = ownEntries?.filter(({ photo }) => photo) || [];
  const now = withPhotos[0];
  const then = withPhotos[withPhotos.length - 1];

  return (
    <>
      {now && then.date !== now.date && (
        <ThenAndNow then={then} now={now} onOpen={(entry) => setOpen({ entry })} />
      )}

      <section className="plant-diary">
        <div className="plant-diary-top">
          <h3>Diary</h3>
          <button
            type="button"
            className="btn"
            onClick={() => setOpen({ entry: { plantUid: plant.uid }, editing: true })}
          >
            Add entry
          </button>
        </div>

        {failed && <p className="rating-text">Your diary couldn&apos;t be opened in this browser.</p>}
        {ownEntries?.length === 0 && <p className="rating-text">No entries yet.</p>}
        {ownEntries?.length > 0 && (
          <EntryWall entries={ownEntries} showNames={false} onOpen={(entry) => setOpen({ entry })} />
        )}

        {open && <EntryDialog linkToPlant={false} open={open} setOpen={setOpen} plants={plants} save={save} remove={remove} onDeath={onDeath} />}
      </section>
    </>
  );
}

export default PlantDiary;
