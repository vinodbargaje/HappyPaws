import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import '@/App.css';
import LandingPage from '@/pages/LandingPage';
import Login from '@/pages/Login';
import RegisterPetOwner from '@/pages/RegisterPetOwner';
import RegisterCaregiver from '@/pages/RegisterCaregiver';
import PetOwnerDashboard from '@/pages/PetOwnerDashboard';
import CaregiverDashboard from '@/pages/CaregiverDashboard';
import SearchCaregivers from '@/pages/SearchCaregivers';
import CaregiverProfile from '@/pages/CaregiverProfile';
import AdminDashboard from '@/pages/AdminDashboard';
import { AuthProvider, useAuth } from '@/context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (role && user.role !== role) {
    return <Navigate to="/" />;
  }
  
  return children;
};

function AppRoutes() {
  const { user } = useAuth();
  
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={user.role === 'pet_owner' ? '/dashboard/owner' : user.role === 'pet_caregiver' ? '/dashboard/caregiver' : '/admin'} /> : <LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register/pet-owner" element={<RegisterPetOwner />} />
      <Route path="/register/caregiver" element={<RegisterCaregiver />} />
      <Route
        path="/dashboard/owner"
        element={
          <ProtectedRoute role="pet_owner">
            <PetOwnerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/caregiver"
        element={
          <ProtectedRoute role="pet_caregiver">
            <CaregiverDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/search"
        element={
          <ProtectedRoute role="pet_owner">
            <SearchCaregivers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/caregiver/:id"
        element={
          <ProtectedRoute>
            <CaregiverProfile />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="App">
          <AppRoutes />
          <Toaster position="top-center" richColors />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;