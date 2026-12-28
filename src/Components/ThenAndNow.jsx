import './Tape.css';
import './ThenAndNow.css';
import { countDays, formatDate } from '../dates';
import EntryPhoto from './EntryPhoto';

// A plant's latest diary photo, with its first one taped over the corner.
function ThenAndNow({ then, now, onOpen }) {
  const days = countDays(then.date, now.date);
  const sameYear = then.date.slice(0, 4) === now.date.slice(0, 4);
  const thenDate = formatDate(then.date, { month: 'numeric', day: 'numeric', ...(!sameYear && { year: '2-digit' }) });

  return (
    <section className="then-and-now">
      <h3>Then and now</h3>
      <div className="then-and-now-photos">
        <button type="button" className="now-photo" onClick={() => onOpen(now)}>
          <EntryPhoto photo={now.photo} alt={`Now, ${formatDate(now.date)}`} />
          <small>{formatDate(now.date)} · {days} {days === 1 ? 'day' : 'days'} later</small>
        </button>
        <button type="button" className="then-photo" onClick={() => onOpen(then)}>
          <span className="tape">{thenDate}</span>
          <EntryPhoto photo={then.photo} alt={`Then, ${formatDate(then.date)}`} />
        </button>
      </div>
    </section>
  );
}

export default ThenAndNow;
