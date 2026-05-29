import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './src/utils/toast';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginPage from './src/pages/LoginPage';
import RegisterPage from './src/pages/RegisterPage';
import DashboardPage from './src/pages/DashboardPage';
import StudentsPage from './src/pages/StudentsPage';
import ConvenorsPage from './src/pages/ConvenorPage';
import ApprovalsPage from './src/pages/ApprovalsPage';
import ClubsPage from './src/pages/ClubsPage';
import EventsPage from './src/pages/EventsPage';
import ParticipationPage from './src/pages/ParticipationPage';
import MyClubPage from './src/pages/MyClubPage';
import AnnouncementPage from './src/pages/AnnouncementPage';
import StudentAnnouncementsPage from './src/pages/StudentAnnouncementsPage';
import Layout from './src/components/Layout';
import ErrorBoundary from './src/components/ErrorBoundary';

const PrivateRoute = ({ children }) => { const { userInfo } = useAuth(); return userInfo ? children : <Navigate to="/login" replace />; };
const AdminRoute   = ({ children }) => { const { userInfo } = useAuth(); if (!userInfo) return <Navigate to="/login" replace />; if (userInfo.role !== 'admin') return <Navigate to="/dashboard" replace />; return children; };
const StudentRoute = ({ children }) => { const { userInfo } = useAuth(); if (!userInfo) return <Navigate to="/login" replace />; if (userInfo.role !== 'student') return <Navigate to="/dashboard" replace />; return children; };
const ConvenorRoute= ({ children }) => { const { userInfo } = useAuth(); if (!userInfo) return <Navigate to="/login" replace />; if (userInfo.role !== 'convenor') return <Navigate to="/dashboard" replace />; return children; };
const AnnouncementRoute = () => {
  const { userInfo } = useAuth();
  if (!userInfo) return <Navigate to="/login" replace />;
  if (userInfo.role === 'convenor') return <Layout><AnnouncementPage /></Layout>;
  if (userInfo.role === 'student') return <Layout><StudentAnnouncementsPage /></Layout>;
  return <Navigate to="/dashboard" replace />;
};

function AppRoutes() {
  const { userInfo } = useAuth();
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={!userInfo ? <LoginPage />    : <Navigate to="/dashboard" replace />} />
      <Route path="/register" element={!userInfo ? <RegisterPage /> : <Navigate to="/dashboard" replace />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* All roles */}
      <Route path="/dashboard"      element={<PrivateRoute><Layout><DashboardPage /></Layout></PrivateRoute>} />
      <Route path="/clubs"          element={<PrivateRoute><Layout><ClubsPage /></Layout></PrivateRoute>} />
      <Route path="/events"         element={<PrivateRoute><Layout><EventsPage /></Layout></PrivateRoute>} />

      {/* Admin only */}
      <Route path="/students"       element={<AdminRoute><Layout><StudentsPage /></Layout></AdminRoute>} />
      <Route path="/convenors"      element={<AdminRoute><Layout><ConvenorsPage /></Layout></AdminRoute>} />
      <Route path="/approvals"      element={<AdminRoute><Layout><ApprovalsPage /></Layout></AdminRoute>} />

      {/* Student only */}
      <Route path="/participation"  element={<StudentRoute><Layout><ParticipationPage /></Layout></StudentRoute>} />

      {/* Convenor only */}
      <Route path="/my-club"        element={<ConvenorRoute><Layout><MyClubPage /></Layout></ConvenorRoute>} />
      <Route path="/announcements"  element={<AnnouncementRoute />} />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Toaster position="top-right" toastOptions={{
            duration: 3500,
            style: { background: '#1e293b', color: '#f1f5f9', borderRadius: '10px', border: '1px solid #334155', fontFamily: "'Sora', sans-serif", fontSize: '14px' },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }} />
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
};
