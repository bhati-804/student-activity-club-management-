import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './src/utils/toast';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginPage from './src/pages/LoginPage';
import DashboardPage from './src/pages/DashboardPage';
import StudentsPage from './src/pages/StudentsPage';
import ClubsPage from './src/pages/ClubsPage';
import EventsPage from './src/pages/EventsPage';
import ParticipationPage from './src/pages/ParticipationPage';
import Layout from './src/components/Layout';

const PrivateRoute = ({ children }) => {
  const { userInfo } = useAuth();
  return userInfo ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { userInfo } = useAuth();
  if (!userInfo) return <Navigate to="/login" replace />;
  if (userInfo.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

const StudentRoute = ({ children }) => {
  const { userInfo } = useAuth();
  if (!userInfo) return <Navigate to="/login" replace />;
  if (userInfo.role !== 'student') return <Navigate to="/dashboard" replace />;
  return children;
};

function AppRoutes() {
  const { userInfo } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={!userInfo ? <LoginPage /> : <Navigate to="/dashboard" replace />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<PrivateRoute><Layout><DashboardPage /></Layout></PrivateRoute>} />
      <Route path="/students" element={<AdminRoute><Layout><StudentsPage /></Layout></AdminRoute>} />
      <Route path="/clubs" element={<PrivateRoute><Layout><ClubsPage /></Layout></PrivateRoute>} />
      <Route path="/events" element={<PrivateRoute><Layout><EventsPage /></Layout></PrivateRoute>} />
      <Route path="/participation" element={<StudentRoute><Layout><ParticipationPage /></Layout></StudentRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1e293b',
              color: '#f1f5f9',
              borderRadius: '10px',
              border: '1px solid #334155',
              fontFamily: "'Sora', sans-serif",
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
