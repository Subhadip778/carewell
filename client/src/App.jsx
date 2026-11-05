import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Nav from './components/Nav.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Chat from './pages/Chat.jsx';
import Appointments from './pages/Appointments.jsx';
import History from './pages/History.jsx';
import DoctorSchedule from './pages/DoctorSchedule.jsx';
import PatientRecords from './pages/PatientRecords.jsx';
import AdminDoctors from './pages/AdminDoctors.jsx';
import { HOME } from './roles.js';

function Guard({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to={HOME[user.role]} replace />;
  return children;
}
export default function App() {
  const { user } = useAuth();
  return (
    <div className="wrap">
      <Nav />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/chat" element={<Guard roles={['patient']}><Chat /></Guard>} />
        <Route path="/appointments" element={<Guard roles={['patient']}><Appointments /></Guard>} />
        <Route path="/history" element={<Guard roles={['patient']}><History /></Guard>} />
        <Route path="/schedule" element={<Guard roles={['doctor']}><DoctorSchedule /></Guard>} />
        <Route path="/records" element={<Guard roles={['doctor', 'admin']}><PatientRecords /></Guard>} />
        <Route path="/admin" element={<Guard roles={['admin']}><AdminDoctors /></Guard>} />
        <Route path="*" element={<Navigate to={user ? HOME[user.role] : '/login'} replace />} />
      </Routes>
    </div>
  );
}
