import './CloseButton.css';

function CloseButton({ onClick }) {
  return (
    <button type="button" className="close-button" onClick={onClick} aria-label="Close" title="Close">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19" /></svg>
    </button>
  );
}

export default CloseButton;
