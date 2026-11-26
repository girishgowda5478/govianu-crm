import { useMemo } from 'react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Leads created per month vs. how many of those converted, last 6 months.
export default function ConversionChart({ leads }) {
  const data = useMemo(() => {
    const now = new Date();
    const buckets = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: MONTHS[d.getMonth()], total: 0, converted: 0 });
    }
    leads.forEach((l) => {
      const d = new Date(l.createdAt);
      const b = buckets.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (b) {
        b.total += 1;
        if (l.status === 'Converted') b.converted += 1;
      }
    });
    return buckets;
  }, [leads]);

  const max = Math.max(4, ...data.map((d) => d.total));
  const step = Math.ceil(max / 4);
  const top = step * 4;
  const W = 600;
  const H = 240;
  const padL = 32;
  const padB = 28;
  const padT = 12;
  const plotH = H - padB - padT;
  const groupW = (W - padL) / data.length;
  const barW = Math.min(22, groupW / 4);
  const y = (v) => padT + plotH - (v / top) * plotH;

  const totals = data.reduce((a, d) => ({ t: a.t + d.total, c: a.c + d.converted }), { t: 0, c: 0 });
  const rate = totals.t ? Math.round((totals.c / totals.t) * 100) : 0;

  return (
    <div className="chart">
      <div className="chart-summary">
        <div>
          <span className="chart-big">{rate}%</span>
          <span className="chart-big-label">of leads from the last 6 months converted</span>
        </div>
        <div className="chart-legend">
          <span><i className="legend-swatch legend-total" /> Leads received</span>
          <span><i className="legend-swatch legend-converted" /> Converted</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label={`Leads received and converted per month; ${rate}% converted overall`}>
        {[0, 1, 2, 3, 4].map((i) => {
          const v = step * i;
          return (
            <g key={i}>
              <line x1={padL} x2={W} y1={y(v)} y2={y(v)} className="chart-grid" />
              <text x={padL - 8} y={y(v) + 4} textAnchor="end" className="chart-tick">
                {v}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const cx = padL + groupW * i + groupW / 2;
          return (
            <g key={d.key}>
              <rect x={cx - barW - 2} y={y(d.total)} width={barW} height={Math.max(0, y(0) - y(d.total))} rx="4" className="bar-total">
                <title>{`${d.label}: ${d.total} leads`}</title>
              </rect>
              <rect x={cx + 2} y={y(d.converted)} width={barW} height={Math.max(0, y(0) - y(d.converted))} rx="4" className="bar-converted">
                <title>{`${d.label}: ${d.converted} converted`}</title>
              </rect>
              <text x={cx} y={H - 8} textAnchor="middle" className="chart-tick">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
