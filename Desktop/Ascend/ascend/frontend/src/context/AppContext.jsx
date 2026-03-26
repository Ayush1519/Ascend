import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { XP_REWARDS } from '../utils/helpers';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [xpData, setXpData] = useState({ totalXP:0, currentXP:0, level:1, levelTitle:'Newcomer', streak:0, streakHistory:[] });
  const [notification, setNotification] = useState(null);
  const [levelUpData, setLevelUpData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ascend_token');
    const userData = localStorage.getItem('ascend_user');
    if (token && userData) {
      setUser(JSON.parse(userData));
      fetchXP();
    }
    setLoading(false);
  }, []);

  const fetchXP = async () => {
    try {
      const { data } = await api.get('/xp');
      setXpData(data);
    } catch {}
  };

  const gainXP = useCallback(async (source, label, customAmount) => {
    const amount = customAmount ?? XP_REWARDS[source] ?? 10;
    try {
      const { data } = await api.post('/xp/add', { amount, source, label });
      setXpData(prev => ({
        ...prev,
        totalXP: data.totalXP,
        currentXP: data.currentXP,
        level: data.level,
        levelTitle: data.levelTitle,
        streak: data.streak,
      }));
      notify(`⚡ +${amount} XP — ${label || source}`, 'xp');
      if (data.leveled) {
        setLevelUpData({ level: data.level, title: data.levelTitle });
      }
      spawnSparkles();
    } catch {}
  }, []);

  const notify = (msg, type = 'info') => {
    setNotification({ msg, type, id: Date.now() });
    setTimeout(() => setNotification(null), 3000);
  };

  const spawnSparkles = () => {
    const container = document.getElementById('sparkle-container');
    if (!container) return;
    for (let i = 0; i < 8; i++) {
      const el = document.createElement('div');
      el.style.cssText = `
        position:fixed; pointer-events:none; z-index:9999;
        left:${20+Math.random()*60}vw; top:${20+Math.random()*60}vh;
        font-size:${14+Math.random()*16}px;
        --tx:${Math.random()*100-50}px; --ty:-${50+Math.random()*100}px;
        animation: sparkle 1s ease-out forwards;
      `;
      el.textContent = ['⭐','✨','💫','🌟'][Math.floor(Math.random()*4)];
      container.appendChild(el);
      setTimeout(() => el.remove(), 1000);
    }
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('ascend_token', data.token);
    localStorage.setItem('ascend_user', JSON.stringify(data.user));
    setUser(data.user);
    await fetchXP();
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('ascend_token', data.token);
    localStorage.setItem('ascend_user', JSON.stringify(data.user));
    setUser(data.user);
    await fetchXP();
    return data;
  };

  const logout = () => {
    localStorage.removeItem('ascend_token');
    localStorage.removeItem('ascend_user');
    setUser(null);
    setXpData({ totalXP:0, currentXP:0, level:1, levelTitle:'Newcomer', streak:0, streakHistory:[] });
  };

  return (
    <AppContext.Provider value={{ user, xpData, gainXP, notify, notification, levelUpData, setLevelUpData, login, register, logout, loading, fetchXP }}>
      {children}
    </AppContext.Provider>
  );
}
