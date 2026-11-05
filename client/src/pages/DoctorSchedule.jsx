import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fd } from '../api.js';
export default function DoctorSchedule() {
  const [list, setList] = useState([]);
  useEffect(() => { api('/appointments/doctor').then(setList); }, []);
  return (
    <div className="card"><h3>My schedule</h3>
      <div className="tw"><table><thead><tr><th>When</th><th>Patient</th><th>Status</th><th></th></tr></thead>
        <tbody>{list.length ? list.map((a) => (
          <tr key={a._id}><td>{fd(a.date)} {a.time}</td><td>{a.patient?.name}<br /><small>{a.mrd}</small></td>
            <td><span className={`st${a.status === 'Cancelled' ? ' x' : ''}`}>{a.status}</span></td>
            <td><Link className="btn s o" to={`/records?mrd=${a.mrd}`}>Open record</Link></td></tr>
        )) : <tr><td colSpan="4">No appointments yet.</td></tr>}</tbody></table></div></div>
  );
}
