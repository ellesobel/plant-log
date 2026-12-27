import './RatingIcons.css';

const ICONS = {
  drop: <path d="M12 2.5C12 2.5 5 10.6 5 15a7 7 0 0 0 14 0C19 10.6 12 2.5 12 2.5Z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4.8" />
      <path
        d="M12 1.8v2.6M12 19.6v2.6M1.800 12h2.600M19.600 12h2.600M4.800 4.800l1.800 1.800M17.400 17.400l1.800 1.800M4.800 19.200l1.800-1.800M17.400 6.600l1.800-1.800"
        stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"
      />
    </>
  ),
  trowel: (
    <g transform="rotate(45 12 12)">
      <rect x="9.900" y="-1.500" width="4.200" height="8.500" rx="2.100" />
      <rect x="11.100" y="6" width="1.800" height="5" />
      <path d="M7.600 10.500h8.800c.7 0 1.100.5 1.100 1.200 0 5.300-2.700 9.600-5.500 12.300-2.800-2.700-5.500-7-5.500-12.300 0-.7.4-1.200 1.100-1.200Z" />
    </g>
  ),
};

// icon: 'drop', 'sun' or 'trowel'
function RatingIcons({ icon, level }) {
  return (
    <div className={`rating-icons rating-${icon}`} role="img" aria-label={`${level} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className={n <= level ? 'filled' : ''} aria-hidden="true">
          {ICONS[icon]}
        </svg>
      ))}
    </div>
  );
}

export default RatingIcons;
