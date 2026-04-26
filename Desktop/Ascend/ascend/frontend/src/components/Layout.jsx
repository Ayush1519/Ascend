import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const NAV = [
  { to:'/', icon:'🏠', label:'Dashboard' },
  { to:'/fitness', icon:'💪', label:'Fitness' },
  { to:'/goals', icon:'🎯', label:'Goals' },
  { to:'/notes', icon:'📓', label:'Notes' },
  { to:'/mindset', icon:'🧠', label:'Mindset' },
  { to:'/analytics', icon:'📈', label:'Analytics' },
];

export default function Layout() {
  const { xpData, user, logout } = useApp();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const pct = Math.min((xpData.currentXP / 1000) * 100, 100);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      {/* SIDEBAR */}
      <aside style={{
        width: collapsed ? 72 : 220,
        background:'var(--surface)',
        borderRight:'1px solid var(--border)',
        display:'flex', flexDirection:'column',
        padding:'20px 0', position:'fixed',
        top:0, bottom:0, left:0, zIndex:100,
        transition:'width 0.25s ease', overflow:'hidden'
      }}>
        {/* Logo */}
        <div style={{ padding: collapsed ? '0 12px 20px' : '0 20px 20px', display:'flex', alignItems:'center', justifyContent: collapsed ? 'center' : 'space-between' }}>
          {!collapsed && (
            <span style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:20, color:'var(--accent)', letterSpacing:2, textShadow:'0 0 20px var(--glow)' }}>ASCEND</span>
          )}
          <button onClick={() => setCollapsed(!collapsed)} style={{
            background:'transparent', border:'1px solid var(--border)',
            borderRadius:8, color:'var(--text-dim)', padding:'4px 8px', fontSize:12
          }}>{collapsed ? '→' : '←'}</button>
        </div>

        {/* XP Mini Bar */}
        {!collapsed && (
          <div style={{ padding:'0 16px 20px', borderBottom:'1px solid var(--border)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
              <span style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:13 }}>Lv.{xpData.level} — {xpData.levelTitle}</span>
            </div>
            <div style={{ background:'var(--surface2)', borderRadius:100, height:6, overflow:'hidden' }}>
              <div style={{ width:`${pct}%`, height:'100%', background:'linear-gradient(90deg, var(--accent), var(--accent2))', borderRadius:100, transition:'width 0.6s ease' }} />
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:4, fontFamily:'JetBrains Mono,monospace', fontSize:10, color:'var(--text-muted)' }}>
              <span>{xpData.currentXP} XP</span><span>1000 XP</span>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav style={{ flex:1, padding:'12px 0', display:'flex', flexDirection:'column', gap:4 }}>
          {NAV.map(({ to, icon, label }) => (
            <NavLink key={to} to={to} end={to==='/'} style={({ isActive }) => ({
              display:'flex', alignItems:'center', gap:12,
              padding: collapsed ? '12px 0' : '11px 16px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              margin:'0 8px', borderRadius:12,
              background: isActive ? 'rgba(124,92,252,0.15)' : 'transparent',
              color: isActive ? 'var(--accent)' : 'var(--text-dim)',
              fontWeight: isActive ? 600 : 400, fontSize:14,
              borderLeft: isActive && !collapsed ? '3px solid var(--accent)' : '3px solid transparent',
              transition:'all 0.15s',
            })}>
              <span style={{ fontSize:18, flexShrink:0 }}>{icon}</span>
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div style={{ padding: collapsed ? '12px 8px' : '12px 16px', borderTop:'1px solid var(--border)' }}>
          {!collapsed && (
            <div style={{ marginBottom:10, display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:34, height:34, background:'linear-gradient(135deg,var(--accent),var(--accent2))', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:14, flexShrink:0 }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ overflow:'hidden' }}>
                <div style={{ fontWeight:600, fontSize:13, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.name}</div>
                <div style={{ fontSize:11, color:'var(--text-muted)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.email}</div>
              </div>
            </div>
          )}
          <button onClick={handleLogout} style={{
            width:'100%', padding:'8px', background:'transparent',
            border:'1px solid var(--border)', borderRadius:10,
            color:'var(--text-dim)', fontSize:12, display:'flex',
            alignItems:'center', justifyContent:'center', gap:6
          }}>
            {collapsed ? '🚪' : '🚪 Sign Out'}
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{ marginLeft: collapsed ? 72 : 220, flex:1, minHeight:'100vh', transition:'margin-left 0.25s ease' }}>
        <Outlet />
      </main>
    </div>
  );
}
