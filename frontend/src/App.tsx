import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import Header from './components/Header'
import NightSky from './components/NightSky'
import Home from './pages/Home'
import Profile from './pages/Profile'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <div className="app">
        {/* Animated night sky background */}
        <NightSky />
        
        {/* Header overlay */}
        <Header />
        
        {/* Main content */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  )
}

export default App