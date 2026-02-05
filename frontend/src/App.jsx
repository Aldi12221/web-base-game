import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SignIn from './pages/Auth/SignIn';
import SignUp from './pages/Auth/SignUp';
import Home from './pages/User/Home';
import Discover from './pages/User/Discover';
import GameDetail from './pages/User/GameDetail';
import UserProfile from './pages/User/UserProfile';
import ManageGame from './pages/Game/ManageGame';
import AdminDashboard from './pages/Admin/AdminDashboard';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/signin" />;
  if (role && user.role !== role) return <Navigate to="/" />;

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />

      <Route path="/" element={<Home />} />
      <Route path="/games" element={<Discover />} />
      <Route path="/games/:slug" element={<GameDetail />} />
      <Route path="/profile/:username" element={<UserProfile />} />

      {/* Admin/Developer restricted */}
      <Route path="/manage-game" element={
        <ProtectedRoute>
          <ManageGame />
        </ProtectedRoute>
      } />

      <Route path="/admin" element={
        <ProtectedRoute role="admin">
          <AdminDashboard />
        </ProtectedRoute>
      } />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app-container">
          <Navbar />
          <main className="container section">
            <AppRoutes />
            <Footer />
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
