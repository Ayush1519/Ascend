import React from 'react';
export default function PageHeader({ icon, title, subtitle }) {
  return (
    <div style={{ padding:'36px 36px 0', marginBottom:28 }} className="fade-up">
      <div style={{ fontFamily:'Syne,sans-serif', fontSize:30, fontWeight:800, marginBottom:6 }}>
        {icon} {title}
      </div>
      {subtitle && <div style={{ color:'var(--text-dim)', fontSize:15 }}>{subtitle}</div>}
    </div>
  );
}
