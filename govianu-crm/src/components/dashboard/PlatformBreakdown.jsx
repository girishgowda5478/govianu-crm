import { useNavigate } from 'react-router-dom';
import { PLATFORMS } from '../../data/constants';

export default function PlatformBreakdown({ leads }) {
  const navigate = useNavigate();
  const max = Math.max(1, ...PLATFORMS.map((p) => leads.filter((l) => l.platformId === p.id).length));

  return (
    <ul className="platform-list">
      {PLATFORMS.map((p) => {
        const mine = leads.filter((l) => l.platformId === p.id);
        const converted = mine.filter((l) => l.status === 'Converted').length;
        return (
          <li key={p.id}>
            <button type="button" className="platform-row" style={{ '--platform-color': p.color }} onClick={() => navigate(`/leads?platform=${p.id}`)}>
              <span className="platform-row-top">
                <span className="platform-row-name">
                  <span className="platform-swatch" />
                  {p.name}
                </span>
                <span className="platform-row-count">
                  {mine.length} leads, {converted} won
                </span>
              </span>
              <span className="meter">
                <span className="meter-fill" style={{ width: `${(mine.length / max) * 100}%` }} />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
