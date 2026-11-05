import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, fd } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { HistoryTable } from './History.jsx';
function Complete({ a, done }) {
  const [dx, setDx] = useState(''); const [rx, setRx] = useState(''); const [err, setErr] = useState('');
  async function save() {
    try { await api('/records/complete', { method: 'POST', body: { appointmentId: a._id, diagnosis: dx, prescription: rx } }); done(); }
    catch (e) { setErr(e.message); }
  }
  return (
    <div className="card sec"><h3>Visit on {fd(a.date)} {a.time}</h3>
      <label>Diagnosis</label><input value={dx} onChange={(e) => setDx(e.target.value)} />
      <label>Prescription</label><textarea rows="2" value={rx} onChange={(e) => setRx(e.target.value)} />
      <button className="btn" onClick={save}>Save and complete visit</button><div className="err">{err}</div></div>
  );
}
export default function PatientRecords() {
  const { user } = useAuth(); const [sp, setSp] = useSearchParams();
  const [mrd, setMrd] = useState(sp.get('mrd') || ''); const [data, setData] = useState(null); const [err, setErr] = useState('');
  const open = (m) => { setErr(''); setData(null); if (!m) return;
    api('/records/patient/' + encodeURIComponent(m.trim())).then(setData).catch((e) => setErr(e.message)); };
  useEffect(() => { open(sp.get('mrd')); }, [sp]);
  return (
    <>
      <div className="card"><h3>Open patient record</h3>
        <form className="row" onSubmit={(e) => { e.preventDefault(); setSp({ mrd }); }}>
          <input style={{ maxWidth: 260 }} value={mrd} onChange={(e) => setMrd(e.target.value)} placeholder="MRD number" aria-label="MRD number" />
          <button className="btn s">Open</button></form><div className="err">{err}</div></div>
      {data && <><div className="sec"><HistoryTable data={data} /></div>
        {user.role === 'doctor' && data.open.map((a) => <Complete key={a._id} a={a} done={() => open(sp.get('mrd'))} />)}</>}
    </>
  );
}
