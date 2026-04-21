import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import SplashScreen from './screens/auth/SplashScreen';
import OnboardingScreen from './screens/auth/OnboardingScreen';
import LoginScreen from './screens/auth/LoginScreen';
import RegisterScreen from './screens/auth/RegisterScreen';
import CivilianHome from './screens/civilian/HomeScreen';
import GovHome from './screens/government/GovHomeScreen';
import MapScreen from './screens/civilian/MapScreen';
import ChatbotScreen from './screens/civilian/ChatbotScreen';
import NewsScreen from './screens/civilian/NewsScreen';
import ImageUploaderScreen from './screens/civilian/ImageUploaderScreen';
import SOSScreen from './screens/civilian/SOSScreen';
import GovReports from './screens/government/InfrastructureReportsScreen';
import GovResources from './screens/government/GovResourcesScreen';

function AppContent() {
  const { user, profile, loading, isAdmin } = useAuth();
  const hasOnboarded = localStorage.getItem('saharaHasOnboarded') === 'true';

  if (loading) return <SplashScreen />;

  return (
    <Routes>
      <Route path="/onboarding" element={!hasOnboarded ? <OnboardingScreen /> : <Navigate to="/login" />} />
      <Route path="/login" element={!user ? <LoginScreen /> : <Navigate to="/" />} />
      <Route path="/register" element={!user ? <RegisterScreen /> : <Navigate to="/" />} />
      
      <Route path="/" element={
        !hasOnboarded ? <Navigate to="/onboarding" /> : (
          user ? (isAdmin ? <GovHome /> : <CivilianHome />) : <Navigate to="/login" />
        )
      } />
      
      {/* Civilian Routes */}
      <Route path="/map" element={user ? <MapScreen /> : <Navigate to="/login" />} />
      <Route path="/chat" element={user ? <ChatbotScreen /> : <Navigate to="/login" />} />
      <Route path="/news" element={user ? <NewsScreen /> : <Navigate to="/login" />} />
      <Route path="/report" element={user ? <ImageUploaderScreen /> : <Navigate to="/login" />} />
      <Route path="/sos" element={user ? <SOSScreen /> : <Navigate to="/login" />} />
      
      {/* Government Routes */}
      <Route path="/government/reports" element={user && isAdmin ? <GovReports /> : <Navigate to="/" />} />
      <Route path="/government/resources" element={user && isAdmin ? <GovResources /> : <Navigate to="/" />} />
      <Route path="/government/map" element={user && isAdmin ? <MapScreen /> : <Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
