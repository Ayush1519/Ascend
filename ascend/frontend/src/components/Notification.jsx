import React from 'react';
import { useApp } from '../context/AppContext';

export default function Notification() {
  const { notification } = useApp();
  return (
    <div style={{
      position:'fixed', bottom:28, right:28, zIndex:9000,
      transform: notification ? 'translateX(0)' : 'translateX(200px)',
      opacity: notification ? 1 : 0,
      transition:'all 0.3s ease',
      background:'var(--surface2)', border:'1px solid var(--accent3)',
      borderRadius:14, padding:'13px 20px', fontSize:14,
      boxShadow:'0 8px 32px rgba(0,0,0,0.4)', maxWidth:280,
      animation: notification ? 'slideIn 0.3s ease' : 'none',
    }}>
      {notification?.msg}
    </div>
  );
}
