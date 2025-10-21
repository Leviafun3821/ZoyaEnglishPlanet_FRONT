import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import Login from './components/Login';
import ZoyaAdmin from './components/ZoyaAdmin';
import ClientDashboard from './components/ClientDashboard';

// Компонент для защиты маршрутов
const ProtectedRoute = ({ role }: { role: string }) => {
  const token = localStorage.getItem('jwtToken');
  if (!token) return <Navigate to="/" replace />;
  try {
    const decoded: any = jwtDecode(token);
    if (decoded.exp * 1000 < Date.now() || decoded.role !== role) {
      localStorage.removeItem('jwtToken');
      localStorage.removeItem('userId');
      return <Navigate to="/" replace />;
    }
    return <Outlet />;
  } catch (error) {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userId');
    return <Navigate to="/" replace />;
  }
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute role="ROLE_ADMIN" />}>
          <Route path="/zoya-admin" element={<ZoyaAdmin />} />
        </Route>
        <Route element={<ProtectedRoute role="ROLE_CLIENT" />}>
          <Route path="/client-dashboard" element={<ClientDashboard />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;