import { fd } from '../api.js';
export default function DoctorCard({ d, onBook }) {
  return (
    <div className="doc">
      <b>{d.name}</b>
      <span>{d.specialty} · {d.hospital}</span>
      <div className="slots">
        {d.slots.length ? d.slots.map((s) => (
          <button key={s.date + s.time} className="slot" onClick={() => onBook(d, s)}>{fd(s.date)} {s.time}</button>
        )) : <span>No open slots</span>}
      </div>
    </div>
  );
}
