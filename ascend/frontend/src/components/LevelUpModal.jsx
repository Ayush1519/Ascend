import React from 'react';
import { useApp } from '../context/AppContext';

export default function LevelUpModal() {
  const { levelUpData, setLevelUpData } = useApp();
  if (!levelUpData) return null;
  return (
    <div style={{
      position:'fixed', inset:0, background:'rgba(0,0,0,0.85)',
      backdropFilter:'blur(10px)', display:'flex',
      alignItems:'center', justifyContent:'center', zIndex:10000,
      animation:'fadeUp 0.3s ease',
    }} onClick={() => setLevelUpData(null)}>
      <div style={{
        background:'var(--surface)', border:'1px solid var(--accent)',
        borderRadius:28, padding:48, textAlign:'center', maxWidth:420,
        width:'90%', boxShadow:'0 0 80px rgba(124,92,252,0.4)',
        animation:'levelup 0.4s ease',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize:80, marginBottom:16, animation:'pulse 1s ease-in-out 3' }}>🎉</div>
        <div style={{ fontFamily:'Syne,sans-serif', fontSize:14, letterSpacing:4, color:'var(--text-dim)', textTransform:'uppercase', marginBottom:8 }}>Level Up!</div>
        <div style={{ fontFamily:'Syne,sans-serif', fontSize:64, fontWeight:800, color:'var(--gold)', lineHeight:1 }}>{levelUpData.level}</div>
        <div style={{ fontFamily:'Syne,sans-serif', fontSize:22, fontWeight:700, margin:'12px 0 8px', background:'linear-gradient(135deg,var(--accent),var(--accent2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>{levelUpData.title}</div>
        <div style={{ color:'var(--text-dim)', marginBottom:28, fontSize:15 }}>You've unlocked a new tier of potential!</div>
        <div style={{ display:'flex', gap:10, justifyContent:'center', marginBottom:28, flexWrap:'wrap' }}>
          {['🏅 New Badge','⚡ +200 Bonus XP','🔓 Title Unlocked'].map(r => (
            <span key={r} style={{ padding:'7px 14px', background:'rgba(124,92,252,0.15)', border:'1px solid var(--accent)', borderRadius:20, fontSize:13, color:'var(--accent)' }}>{r}</span>
          ))}
        </div>
        <button onClick={() => setLevelUpData(null)} style={{
          width:'100%', padding:14, background:'linear-gradient(135deg,var(--accent),var(--accent2))',
          border:'none', borderRadius:14, color:'white',
          fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16,
          boxShadow:'0 8px 24px rgba(124,92,252,0.4)', cursor:'pointer'
        }}>Keep Ascending 🚀</button>
      </div>
    </div>
  );
}
