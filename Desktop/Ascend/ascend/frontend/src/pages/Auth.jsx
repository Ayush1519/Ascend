import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Input from '../components/Input';
import Btn from '../components/Btn';

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name:'', email:'', password:'' });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useApp();
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    setErr(''); setLoading(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      navigate('/');
    } catch (ex) {
      setErr(ex.response?.data?.message || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center',
      justifyContent:'center', background:'var(--bg)',
      backgroundImage:'radial-gradient(ellipse at 30% 40%, rgba(124,92,252,0.08) 0%, transparent 60%), radial-gradient(ellipse at 70% 70%, rgba(252,92,125,0.05) 0%, transparent 60%)',
    }}>
      <div style={{ width:'100%', maxWidth:420, padding:24 }} className="fade-up">
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <div style={{ fontSize:56, marginBottom:12 }} className="float-anim">⚡</div>
          <div style={{ fontFamily:'Syne,sans-serif', fontSize:36, fontWeight:800, color:'var(--accent)', letterSpacing:3, textShadow:'0 0 30px var(--glow)' }}>ASCEND</div>
          <div style={{ color:'var(--text-dim)', marginTop:6, fontSize:15 }}>Your Self-Improvement OS</div>
        </div>

        {/* Card */}
        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:24, padding:36 }}>
          <div style={{ display:'flex', gap:4, marginBottom:28, background:'var(--surface2)', borderRadius:12, padding:4 }}>
            {['login','register'].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                flex:1, padding:'9px', borderRadius:9, border:'none',
                background: mode===m ? 'var(--accent)' : 'transparent',
                color: mode===m ? 'white' : 'var(--text-dim)',
                fontWeight: mode===m ? 600 : 400, fontSize:14, cursor:'pointer', transition:'all 0.2s'
              }}>{m === 'login' ? 'Sign In' : 'Sign Up'}</button>
            ))}
          </div>

          <form onSubmit={handle} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {mode === 'register' && (
              <Input placeholder="Your name" value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} required />
            )}
            <Input type="email" placeholder="Email address" value={form.email} onChange={e => setForm(p=>({...p,email:e.target.value}))} required />
            <Input type="password" placeholder="Password" value={form.password} onChange={e => setForm(p=>({...p,password:e.target.value}))} required />
            {err && <div style={{ color:'var(--accent2)', fontSize:13, padding:'10px 14px', background:'rgba(252,92,125,0.1)', borderRadius:10 }}>⚠️ {err}</div>}
            <Btn type="submit" style={{ width:'100%', justifyContent:'center', padding:14, fontSize:15, marginTop:4 }} disabled={loading}>
              {loading ? '...' : mode === 'login' ? '⚡ Sign In & Ascend' : '🚀 Create Account'}
            </Btn>
          </form>

          <div style={{ textAlign:'center', marginTop:20, color:'var(--text-muted)', fontSize:13 }}>
            {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            <span onClick={() => setMode(mode==='login'?'register':'login')} style={{ color:'var(--accent)', cursor:'pointer', fontWeight:600 }}>
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
