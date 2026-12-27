import './SearchBar.css';
import { useEffect, useState } from 'react';
import { getSuggestions } from '../perenual';

const PAUSE = 350; // ms to wait after typing, so not every letter is a request

// Shows a suggestion with the part that hasn't been typed in bold.
function Suggestion({ name, typed }) {
  const start = name.toLowerCase().indexOf(typed);
  if (start < 0) return name;
  const end = start + typed.length;
  return <><b>{name.slice(0, start)}</b>{name.slice(start, end)}<b>{name.slice(end)}</b></>;
}

// The string the tag hangs from. One end goes behind the tag, the other in front.
function Twine({ className, path }) {
  return (
    <svg className={`twine ${className}`} viewBox="0 0 80 180" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

// onSearch(term) runs a search. onPick(plants) shows a suggestion's plants.
function SearchBar({ term, setTerm, onSearch, onPick }) {
  const [typed, setTyped] = useState(''); // what suggestions are for; '' hides them
  const [suggestions, setSuggestions] = useState([]);
  const [active, setActive] = useState(-1); // picked with the arrow keys

  useEffect(() => {
    if (!typed) return;
    let current = true;
    const timer = setTimeout(async () => {
      const found = await getSuggestions(typed);
      if (!current) return;
      setSuggestions(found);
      setActive(-1);
    }, PAUSE);
    return () => { current = false; clearTimeout(timer); };
  }, [typed]);

  const close = () => {
    setTyped('');
    setSuggestions([]);
    setActive(-1);
  };

  const pick = ({ name, plants }) => {
    setTerm(name);
    close();
    onPick(plants);
  };

  const submit = (e) => {
    e.preventDefault();
    if (suggestions[active]) return pick(suggestions[active]);
    close();
    onSearch(term);
  };

  const handleKeyDown = (e) => {
    if (suggestions.length === 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      // -1 is the text box itself, so the arrows go through it on the way round.
      const steps = suggestions.length + 1;
      setActive((active + 1 + (e.key === 'ArrowDown' ? 1 : steps - 1)) % steps - 1);
    } else if (e.key === 'Escape') {
      close();
    }
  };

  const open = suggestions.length > 0;

  return (
    <form id="search-container" onSubmit={submit}>
      <Twine className="twine-back" path="M63 173C46 160 32 150 37 118S22 44 44 0" />
      <div className="kraft-tag">
        <div className="tag-hole" />
        <input
          id="search-form"
          type="text"
          placeholder="Search for a plant..."
          autoComplete="off"
          role="combobox"
          aria-label="Search for a plant"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="search-suggestions"
          aria-activedescendant={active >= 0 ? `suggestion-${active}` : undefined}
          value={term}
          onChange={(e) => {
            setTerm(e.target.value);
            setTyped(e.target.value.trim().toLowerCase());
            if (!e.target.value.trim()) close();
          }}
          onKeyDown={handleKeyDown}
          onBlur={close}
        />
        <button id="search-btn" type="submit" aria-label="Search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M15.5 15.500 21 21" />
          </svg>
        </button>
      </div>
      <Twine className="twine-front" path="M63 173C38 174 20 158 19 128S42 50 32 0" />

      {open && (
        <ul id="search-suggestions" role="listbox" aria-label="Suggestions">
          {suggestions.map((suggestion, i) => (
            <li
              key={suggestion.name}
              id={`suggestion-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()} // keep the cursor in the text box
              onClick={() => pick(suggestion)}
            >
              <Suggestion name={suggestion.name} typed={typed} />
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

export default SearchBar;
