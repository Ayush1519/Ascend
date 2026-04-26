import React from 'react';
const variants = {
  primary: { background:'var(--accent)', color:'#fff', boxShadow:'0 4px 16px rgba(124,92,252,0.4)', border:'none' },
  success: { background:'var(--accent3)', color:'#0a0a0f', boxShadow:'0 4px 16px rgba(92,252,157,0.3)', border:'none' },
  danger:  { background:'var(--accent2)', color:'#fff', border:'none' },
  outline: { background:'transparent', color:'var(--text)', border:'1px solid var(--border)' },
  ghost:   { background:'transparent', color:'var(--text-dim)', border:'none' },
};
export default function Btn({ children, variant='primary', style={}, ...props }) {
  return (
    <button style={{
      padding:'10px 20px', borderRadius:12, fontSize:14, fontWeight:500,
      cursor:'pointer', transition:'all 0.18s', display:'inline-flex',
      alignItems:'center', gap:7, ...variants[variant], ...style
    }} onMouseEnter={e => e.currentTarget.style.transform='translateY(-1px) scale(1.02)'}
       onMouseLeave={e => e.currentTarget.style.transform=''}
       {...props}>{children}</button>
  );
}
