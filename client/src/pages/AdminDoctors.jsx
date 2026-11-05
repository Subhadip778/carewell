import { useEffect, useState } from 'react';
import { api } from '../api.js';
const SPECS = ['General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist', 'Orthopedist', 'ENT Specialist', 'Gastroenterologist', 'Pulmonologist', 'Pediatrician', 'Gynecologist', 'Psychiatrist', 'Ophthalmologist', 'Endocrinologist'];
function Row({ d, reload, flash }) {
  const [s, setS] = useState(d.specialty); const [t, setT] = useState(d.slotTimes.join(', '));
  const save = () => api('/doctors/' + d._id, { method: 'PUT', body: { specialty: s, hospital: d.hospital, slotTimes: t } }).then(() => flash('Saved ' + d.name)).catch((e) => flash(e.message));
  const del = () => api('/doctors/' + d._id, { method: 'DELETE' }).then(reload).catch((e) => flash(e.message));
  return (
    <tr><td>{d.name}</td>
      <td><select value={s} onChange={(e) => setS(e.target.value)}>{SPECS.map((x) => <option key={x}>{x}</option>)}</select></td>
      <td><input value={t} onChange={(e) => setT(e.target.value)} /></td>
      <td className="row"><button className="btn s" onClick={save}>Save</button><button className="btn s d" onClick={del}>Remove</button></td></tr>
  );
}
export default function AdminDoctors() {
  const [docs, setDocs] = useState([]); const [msg, setMsg] = useState('');
  const [f, setF] = useState({ name: '', hospital: '', specialty: SPECS[0], slotTimes: '09:00, 11:00, 15:00' });
  const reload = () => api('/doctors').then(setDocs); useEffect(() => { reload(); }, []);
  const add = (e) => { e.preventDefault(); api('/doctors', { method: 'POST', body: f }).then(() => { setMsg('Doctor added. Login: username from name, password doctor123.'); reload(); }).catch((x) => setMsg(x.message)); };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <>
      <div className="card"><h3>Doctors, specialties and schedules</h3><p className="why">Slot times are daily, 24-hour, comma separated.</p>{msg && <div className="err">{msg}</div>}
        <div className="tw"><table><thead><tr><th>Doctor</th><th>Specialty</th><th>Slot times</th><th></th></tr></thead>
          <tbody>{docs.map((d) => <Row key={d._id} d={d} reload={reload} flash={setMsg} />)}</tbody></table></div></div>
      <form className="card sec" onSubmit={add}><h3>Add doctor</h3>
        <div className="g2"><div><label>Name</label><input value={f.name} onChange={set('name')} /></div><div><label>Hospital</label><input value={f.hospital} onChange={set('hospital')} /></div>
          <div><label>Specialty</label><select value={f.specialty} onChange={set('specialty')}>{SPECS.map((x) => <option key={x}>{x}</option>)}</select></div>
          <div><label>Slot times</label><input value={f.slotTimes} onChange={set('slotTimes')} /></div></div>
        <button className="btn">Add doctor</button></form>
    </>
  );
}
