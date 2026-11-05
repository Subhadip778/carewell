import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
export default function Register() {
  const [f, setF] = useState({ name: '', age: '', phone: '', password: '' }); const [err, setErr] = useState('');
  const { login } = useAuth(); const go = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    try { const d = await api('/auth/register', { method: 'POST', body: { ...f, age: Number(f.age) } }); login(d); alert('Your MRD number is ' + d.user.mrd + '. Keep it safe: you need it to log in.'); go('/chat'); }
    catch (x) { setErr(x.message); }
  }
  return (
    <div className="auth">
      <div><h1>Create your patient record</h1><p>You get a unique MRD number that keeps your visit history together.</p></div>
      <form className="card" onSubmit={submit}>
        <h2>Register</h2>
        <label>Full name</label><input value={f.name} onChange={set('name')} />
        <div className="g2"><div><label>Age</label><input type="number" value={f.age} onChange={set('age')} /></div>
          <div><label>Mobile (10 digits)</label><input value={f.phone} onChange={set('phone')} /></div></div>
        <label>Password (6+ characters)</label><input type="password" value={f.password} onChange={set('password')} />
        <button className="btn">Register and get MRD</button><div className="err">{err}</div>
        <p className="why">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
