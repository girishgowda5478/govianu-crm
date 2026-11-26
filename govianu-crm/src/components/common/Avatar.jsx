import { initials } from '../../utils/helpers';

const PALETTE = ['#3D6FE0', '#0E9F9A', '#D9822B', '#2F9E5E', '#7C5CDB', '#C2416B'];

export default function Avatar({ name, size = 32 }) {
  const hash = [...(name || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
  const bg = PALETTE[hash % PALETTE.length];
  return (
    <span className="avatar" style={{ width: size, height: size, background: bg, fontSize: size * 0.38 }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
