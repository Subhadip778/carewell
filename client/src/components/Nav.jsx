import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
const LINKS = {
  patient: [['/chat', 'Chatbot'], ['/appointments', 'Appointments'], ['/history', 'History']],
  doctor: [['/schedule', 'Schedule'], ['/records', 'Patient records']],
  admin: [['/admin', 'Manage doctors'], ['/records', 'Patient records']],
};
export default function Nav() {
  const { user, logout } = useAuth();
  const go = useNavigate();
  return (
    <div className="top">
      <div className="brand">Carewell</div>
      {user && (
        <nav className="nav">
          {LINKS[user.role].map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
          <span className="who">{user.mrd || user.name}</span>
          <button onClick={() => { logout(); go('/login'); }}>Log out</button>
        </nav>
      )}
    </div>
  );
}
