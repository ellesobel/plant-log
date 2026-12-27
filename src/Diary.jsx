import './Garden.css';
import './Diary.css';
import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { formatDate, getToday } from './dates';
import { createBackup, restoreBackup } from './diary';
import { loadAllPlants } from './plants';
import { useDiary } from './useDiary';
import EntryDialog from './Components/EntryDialog';
import EntryWall from './Components/EntryWall';
import HomeLink from './Components/HomeLink';

function Diary() {
  const location = useLocation();
  const navigate = useNavigate();
  const { entries, failed, reload, save, remove } = useDiary();
  const [plants, setPlants] = useState(loadAllPlants);
  const [filter, setFilter] = useState(null);
  const [message, setMessage] = useState('');
  const fileInput = useRef(null);

  // The pencil on a plant's card opens this page with a new entry started.
  const [open, setOpenState] = useState(() => {
    const plantUid = location.state?.newEntryFor;
    return plantUid ? { entry: { plantUid }, editing: true } : null;
  });
  const setOpen = (value) => {
    setOpenState(value);
    // Don't start another one when the page is reloaded.
    if (!value && location.state?.newEntryFor) navigate('/diary', { replace: true });
  };

  // Plants that have entries, newest entry first.
  const names = new Map();
  entries?.forEach((entry) => {
    if (!names.has(entry.plantUid)) names.set(entry.plantUid, entry.plantName);
  });
  const activeFilter = names.has(filter) ? filter : null;

  const months = new Map();
  entries?.filter((entry) => !activeFilter || entry.plantUid === activeFilter).forEach((entry) => {
    const month = formatDate(entry.date, { month: 'long', year: 'numeric' });
    months.set(month, [...(months.get(month) || []), entry]);
  });

  const hasLivingPlants = plants.some((plant) => !plant.isDead);

  const downloadBackup = async () => {
    try {
      const url = URL.createObjectURL(await createBackup());
      const link = document.createElement('a');
      link.href = url;
      link.download = `plant-log-backup-${getToday()}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setMessage('Backup downloaded.');
    } catch (error) {
      console.error('Could not make a backup:', error);
      setMessage("Couldn't make a backup. Please try again.");
    }
  };

  const restore = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      await restoreBackup(file);
      setPlants(loadAllPlants());
      await reload();
      setMessage('Backup restored.');
    } catch (error) {
      console.error('Could not restore the backup:', error);
      setMessage("That file couldn't be restored. Pick a plant log backup.");
    }
  };

  return (
    <div className="diary">
      <HomeLink />

      <header className="diary-header">
        <div>
          <h1>My Diary</h1>
          <h2>Notes and photos from the garden</h2>
        </div>
        <div className="diary-buttons">
          <Link to="/garden" className="btn btn-secondary">← Return to garden</Link>
          {hasLivingPlants && (
            <button type="button" className="btn" onClick={() => setOpen({ entry: { plantUid: activeFilter }, editing: true })}>
              New entry
            </button>
          )}
        </div>
      </header>

      {names.size > 1 && (
        <div className="diary-filter" role="group" aria-label="Show entries for">
          {[[null, 'All plants'], ...names].map(([uid, name]) => (
            <button key={uid || 'all'} type="button" aria-pressed={activeFilter === uid} onClick={() => setFilter(uid)}>
              {name}
            </button>
          ))}
        </div>
      )}

      {failed && <p className="diary-empty">Your diary couldn&apos;t be opened in this browser.</p>}
      {entries?.length === 0 && (
        <p className="diary-empty">
          {hasLivingPlants ? 'No entries yet. Write your first one!' : 'Add a plant to your garden first, then write about it here.'}
        </p>
      )}

      {[...months].map(([month, monthEntries]) => (
        <section key={month}>
          <h3>{month}</h3>
          <EntryWall entries={monthEntries} onOpen={(entry) => setOpen({ entry })} />
        </section>
      ))}

      <div className="diary-backup">
        <p>Your garden and diary are only saved in this browser. Download a backup to keep them safe.</p>
        <button type="button" className="btn btn-secondary btn-small" onClick={downloadBackup}>Download backup</button>
        <button type="button" className="btn btn-secondary btn-small" onClick={() => fileInput.current.click()}>Restore backup</button>
        <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={restore} />
        <p role="status">{message}</p>
      </div>

      {open && <EntryDialog open={open} setOpen={setOpen} plants={plants} save={save} remove={remove} onDeath={() => setPlants(loadAllPlants())} />}
    </div>
  );
}

export default Diary;
