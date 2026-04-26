import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Fitness from './pages/Fitness';
import Goals from './pages/Goals';
import Notes from './pages/Notes';
import Mindset from './pages/Mindset';
import Analytics from './pages/Analytics';
import Auth from './pages/Auth';
import Notification from './components/Notification';
import LevelUpModal from './components/LevelUpModal';

function ProtectedRoute({ children }) {
  const { user, loading } = useApp();
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'var(--bg)' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:48, marginBottom:16, animation:'float 2s ease-in-out infinite' }}>⚡</div>
        <div style={{ fontFamily:'Syne,sans-serif', fontSize:24, fontWeight:800, color:'var(--accent)' }}>ASCEND</div>
        <div style={{ color:'var(--text-dim)', marginTop:8 }}>Loading your journey...</div>
      </div>
    </div>
  );
  return user ? children : <Navigate to="/login" />;
}

function AppInner() {
  return (
    <BrowserRouter>
      <div id="sparkle-container" style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:9998 }} />
      <Notification />
      <LevelUpModal />
      <Routes>
        <Route path="/login" element={<Auth />} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="fitness" element={<Fitness />} />
          <Route path="goals" element={<Goals />} />
          <Route path="notes" element={<Notes />} />
          <Route path="mindset" element={<Mindset />} />
          <Route path="analytics" element={<Analytics />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return <AppProvider><AppInner /></AppProvider>;
}
