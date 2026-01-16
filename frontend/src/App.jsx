/**
 * Main App Component
 * Sets up routing and application structure.
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Login } from './auth/Login'
import { Signup } from './auth/Signup'
import { Weather } from './pages/Weather'
import { ProtectedRoute } from './components/ProtectedRoute'

/**
 * Main application component with routing.
 * @returns {JSX.Element} App with routes
 */
function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* Protected route */}
        <Route
          path="/weather"
          element={
            <ProtectedRoute>
              <Weather />
            </ProtectedRoute>
          }
        />
        
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/weather" replace />} />
      </Routes>
    </Router>
  )
}

export default App
