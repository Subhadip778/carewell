import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { HOME } from '../roles.js';
export default function Login() {
  const [id, setId] = useState(''); const [password, setPassword] = useState(''); const [err, setErr] = useState('');
  const { login } = useAuth(); const go = useNavigate();
  async function submit(e) {
    e.preventDefault();
    try { const d = await api('/auth/login', { method: 'POST', body: { id, password } }); login(d); go(HOME[d.user.role]); }
    catch (x) { setErr(x.message); }
  }
  return (
    <div className="auth">
      <div><h1>Describe your symptoms. Book the right doctor.</h1>
        <p>An AI assistant suggests a specialist, you pick a slot, and every visit is stored under your unique MRD number.</p></div>
      <form className="card" onSubmit={submit}>
        <h2>Log in</h2>
        <label>MRD number (patients) or username (staff)</label><input value={id} onChange={(e) => setId(e.target.value)} />
        <label>Password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn">Log in</button><div className="err">{err}</div>
        <p className="why">New patient? <Link to="/register">Register to get your MRD number</Link></p>
      </form>
    </div>
  );
}
