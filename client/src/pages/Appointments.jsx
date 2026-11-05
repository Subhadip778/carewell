import { useEffect, useState } from 'react';
import { api, fd } from '../api.js';
function Row({ a, reload, flash }) {
  const [slots, setSlots] = useState([]); const [pick, setPick] = useState('');
  useEffect(() => { if (a.status === 'Booked') api(`/doctors/${a.doctor._id}/slots?exclude=${a._id}`).then((s) => { setSlots(s); setPick(s[0] ? s[0].date + '|' + s[0].time : ''); }); }, [a._id, a.date, a.time]);
  const act = async (path, body) => { try { await api(`/appointments/${a._id}/${path}`, { method: 'PATCH', body }); reload(); } catch (e) { flash(e.message); } };
  return (
    <tr>
      <td>{a.doctor?.name}<br /><small>{a.doctor?.specialty}</small></td><td>{fd(a.date)} {a.time}</td>
      <td><span className={`st${a.status === 'Cancelled' ? ' x' : ''}`}>{a.status}</span></td>
      <td>{a.status === 'Booked' && (
        <div className="row">
          <select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="New slot">
            {slots.map((s) => <option key={s.date + s.time} value={s.date + '|' + s.time}>{fd(s.date)} {s.time}</option>)}
          </select>
          <button className="btn s o" disabled={!pick} onClick={() => { const [date, time] = pick.split('|'); act('reschedule', { date, time }); }}>Reschedule</button>
          <button className="btn s d" onClick={() => act('cancel')}>Cancel</button>
        </div>)}</td>
    </tr>
  );
}
export default function Appointments() {
  const [list, setList] = useState([]); const [notes, setNotes] = useState([]); const [msg, setMsg] = useState('');
  const reload = () => { api('/appointments/mine').then(setList); api('/appointments/notifications').then(setNotes); };
  useEffect(reload, []);
  return (
    <>
      <div className="card"><h3>My appointments</h3>{msg && <div className="err">{msg}</div>}
        <div className="tw"><table><thead><tr><th>Doctor</th><th>When</th><th>Status</th><th></th></tr></thead>
          <tbody>{list.length ? list.map((a) => <Row key={a._id} a={a} reload={reload} flash={setMsg} />) : <tr><td colSpan="4">No appointments yet. Use the chatbot to book one.</td></tr>}</tbody></table></div></div>
      <div className="card sec"><h3>Notifications</h3>
        {notes.length ? notes.map((n) => <p key={n._id}><small>{new Date(n.createdAt).toLocaleString('en-IN')}</small><br />{n.message}</p>) : <p className="why">Confirmations appear here.</p>}</div>
    </>
  );
}
