import React from 'react';
export default function Input({ style={}, ...props }) {
  return (
    <input style={{
      background:'var(--surface2)', border:'1px solid var(--border)',
      borderRadius:12, padding:'11px 16px', color:'var(--text)',
      fontSize:14, outline:'none', width:'100%',
      transition:'border-color 0.2s', ...style
    }}
    onFocus={e => e.target.style.borderColor='var(--accent)'}
    onBlur={e => e.target.style.borderColor='var(--border)'}
    {...props} />
  );
}
