import { Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';

// Updated paths to match your folder structure
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';

function App() {
  // Your real Google Client ID is securely in place:
  const googleClientId = "701571050073-os7f1m7at5e3igssmcu53trpfckmf95p.apps.googleusercontent.com";

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      {/* THE CINEMATIC CHARACTER SHOWCASE */}
      <div 
        className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-cover bg-center bg-no-repeat" 
        style={{ 
          // Looks directly in your frontend/public folder for epic-bg.jpg
          backgroundImage: "url('/epic-bg.jpg')"
        }} 
      >
        {/* CINEMATIC VIGNETTE OVERLAY
          This darkens the edges of the screen but leaves a clear "spotlight" 
          in the middle so the background remains highly visible behind the cards.
        */}
        <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#060b14]/50 to-[#02050a]/90 backdrop-blur-[2px]"></div>

        <div className="w-full z-10 flex justify-center">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            
            {/* Catch-all: kicks unauthorized users to login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </div>
    </GoogleOAuthProvider>
  );
}

export default App;