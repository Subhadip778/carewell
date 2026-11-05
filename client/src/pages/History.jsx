import { useEffect, useState } from 'react';
import { api, fd } from '../api.js';
export function HistoryTable({ data }) {
  return (
    <div className="card"><h3>Medical history</h3>
      <p className="why">{data.patient.mrd} · {data.patient.name} · age {data.patient.age}</p>
      <div className="tw"><table><thead><tr><th>Visit date</th><th>Doctor</th><th>Diagnosis</th><th>Prescription</th></tr></thead>
        <tbody>{data.visits.length ? data.visits.map((v) => <tr key={v._id}><td>{fd(v.date)}</td><td>{v.doctorName}</td><td>{v.diagnosis}</td><td>{v.prescription}</td></tr>)
          : <tr><td colSpan="4">No completed visits yet.</td></tr>}</tbody></table></div></div>
  );
}
export default function History() {
  const [data, setData] = useState(null);
  useEffect(() => { api('/records/me').then(setData); }, []);
  return data ? <HistoryTable data={data} /> : null;
}
