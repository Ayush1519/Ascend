import React from 'react';
export default function Card({ children, style={}, className='' }) {
  return (
    <div className={className} style={{
      background:'var(--surface)', border:'1px solid var(--border)',
      borderRadius:20, padding:24, ...style
    }}>{children}</div>
  );
}
