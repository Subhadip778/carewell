import { useEffect, useRef, useState } from 'react';
import { api, fd } from '../api.js';
import DoctorCard from '../components/DoctorCard.jsx';
const CHIPS = ['Headache and dizziness', 'Itchy skin rash', 'Knee pain when walking', 'Cough and shortness of breath', 'Trouble sleeping, feeling anxious'];
export default function Chat() {
  const [msgs, setMsgs] = useState([]); const [q, setQ] = useState(''); const [note, setNote] = useState(''); const end = useRef();
  const load = () => api('/chat').then(setMsgs);
  useEffect(() => { load(); }, []);
  useEffect(() => { end.current?.scrollIntoView(); }, [msgs]);
  async function send(text) {
    text = text.trim(); if (!text) return; setQ('');
    setMsgs((m) => [...m, { _id: 't' + Date.now(), role: 'me', text }]);
    try { const bot = await api('/chat', { method: 'POST', body: { text } }); setMsgs((m) => [...m, bot]); }
    catch (e) { setNote(e.message); }
  }
  async function book(d, s) {
    try { await api('/appointments', { method: 'POST', body: { doctorId: d._id, date: s.date, time: s.time } });
      setNote(`Booked with ${d.name} on ${fd(s.date)} at ${s.time}. A confirmation was sent (see Appointments).`); }
    catch (e) { setNote(e.message); }
    load();
  }
  return (
    <div className="card chat">
      <div className="log">
        {!msgs.length && <div className="m bot">Describe your symptoms and how long you have had them. I will suggest a specialist and open slots.</div>}
        {msgs.map((m) => (
          <div key={m._id} className={`m ${m.role}${m.warn ? ' warn' : ''}`}>
            <p>{m.text}</p>{m.doctors?.map((d) => <DoctorCard key={d._id} d={d} onBook={book} />)}
          </div>
        ))}
        {note && <div className="m bot"><b>{note}</b></div>}<div ref={end} />
      </div>
      <div className="chips">{CHIPS.map((c) => <button key={c} className="pill" onClick={() => send(c)}>{c}</button>)}</div>
      <form className="cf" onSubmit={(e) => { e.preventDefault(); send(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. fever and body ache for 2 days" aria-label="Describe your symptoms" />
        <button className="btn">Send</button>
      </form>
    </div>
  );
}
