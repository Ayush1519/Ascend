import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import api from '../utils/api';
import Card from '../components/Card';
import Btn from '../components/Btn';
import Input from '../components/Input';
import PageHeader from '../components/PageHeader';

const MOODS = [
  { label:'Exhausted', emoji:'😫' },
  { label:'Low', emoji:'😕' },
  { label:'Neutral', emoji:'😐' },
  { label:'Good', emoji:'😊' },
  { label:'Amazing', emoji:'🤩' },
];

const DEFAULT_HABITS = [
  { name:'Meditation', icon:'🧘' },
  { name:'Reading', icon:'📖' },
  { name:'Exercise', icon:'🏃' },
  { name:'Journaling', icon:'✍️' },
  { name:'Early Sleep', icon:'😴' },
  { name:'Learn Something', icon:'🎓' },
];

export default function Mindset() {
  const { xpData, gainXP } = useApp();
  const [habits, setHabits] = useState([]);
  const [selectedMood, setSelectedMood] = useState(null);
  const [messages, setMessages] = useState([
    { role:'assistant', text:`Hey Champion! You're on a ${0}-day streak. I'm APEX, your AI coach. Ask me anything about fitness, mindset, habits, or goals! 💪` }
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [newHabit, setNewHabit] = useState('');
  const [newHabitIcon, setNewHabitIcon] = useState('⭐');
  const chatRef = useRef(null);

  useEffect(() => {
    loadHabits();
    setMessages([{ role:'assistant', text:`Hey Champion! You're on a ${xpData.streak || 0}-day streak — that's incredible! I'm APEX, your AI coach. Ask me anything about fitness, mindset, habits, or goals! 💪` }]);
  }, []);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  const loadHabits = async () => {
    try { const { data } = await api.get('/habits'); setHabits(data); } catch {}
  };

  const completeHabit = async (habit) => {
    if (habit.doneToday) return;
    try {
      const { data } = await api.post(`/habits/${habit._id}/complete`);
      setHabits(p => p.map(h => h._id === habit._id ? { ...data.habit, doneToday: true } : h));
      if (data.newlyCompleted) await gainXP('habit_done', `Habit: ${habit.name}`);
    } catch {}
  };

  const addHabit = async () => {
    if (!newHabit.trim()) return;
    try {
      const { data } = await api.post('/habits', { name: newHabit, icon: newHabitIcon });
      setHabits(p => [...p, { ...data, doneToday: false }]);
      setNewHabit('');
    } catch {}
  };

  const deleteHabit = async (id) => {
    try { await api.delete(`/habits/${id}`); setHabits(p => p.filter(h => h._id !== id)); } catch {}
  };

  const logMood = async (mood) => {
    setSelectedMood(mood.label);
    try {
      await api.post('/mood', { mood: mood.label, emoji: mood.emoji });
      await gainXP('mood_log', `Mood: ${mood.label}`);
    } catch {}
  };

  const askCoach = async () => {
    if (!input.trim() || thinking) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(p => [...p, { role:'user', text: userMsg }]);
    setThinking(true);
    try {
      const { data } = await api.post('/coach/ask', {
        message: userMsg,
        context: { level: xpData.level, streak: xpData.streak, xp: xpData.currentXP }
      });
      setMessages(p => [...p, { role:'assistant', text: data.reply }]);
    } catch {
      setMessages(p => [...p, { role:'assistant', text: "Stay consistent — that's the entire secret. Every day you show up, you win. 💪" }]);
    }
    setThinking(false);
  };

  const doneHabitsCount = habits.filter(h => h.doneToday).length;

  return (
    <div>
      <PageHeader icon="🧠" title="Mindset & Habits" subtitle="Build mental strength, track habits, and get AI coaching" />
      <div style={{ padding:'0 36px 40px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

        {/* AI COACH */}
        <div style={{ gridColumn:'1/-1' }}>
          <div style={{
            background:'linear-gradient(135deg,rgba(124,92,252,0.08),rgba(252,92,125,0.04))',
            border:'1px solid rgba(124,92,252,0.3)', borderRadius:24, padding:28
          }}>
            <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:18 }}>
              <div style={{ width:52, height:52, background:'linear-gradient(135deg,var(--accent),var(--accent2))', borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center', fontSize:24 }} className="float-anim">🤖</div>
              <div>
                <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:18 }}>APEX — Your AI Coach</div>
                <div style={{ fontSize:13, color:'var(--accent3)' }}>● Online & Ready</div>
              </div>
            </div>

            {/* CHAT */}
            <div ref={chatRef} style={{ maxHeight:280, overflowY:'auto', display:'flex', flexDirection:'column', gap:12, marginBottom:14, paddingRight:4 }}>
              {messages.map((m, i) => (
                <div key={i} style={{ display:'flex', justifyContent: m.role==='user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth:'80%', padding:'12px 16px', borderRadius: m.role==='user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    background: m.role==='user' ? 'var(--accent)' : 'rgba(255,255,255,0.04)',
                    border: m.role==='assistant' ? '1px solid rgba(255,255,255,0.08)' : 'none',
                    fontSize:14, lineHeight:1.6, color:'var(--text)',
                    animation: i === messages.length-1 ? 'fadeUp 0.3s ease' : 'none'
                  }}>{m.text}</div>
                </div>
              ))}
              {thinking && (
                <div style={{ display:'flex', gap:4, padding:'12px 16px', background:'rgba(255,255,255,0.04)', borderRadius:16, width:'fit-content', border:'1px solid rgba(255,255,255,0.08)' }}>
                  {[0,1,2].map(i => <div key={i} style={{ width:7, height:7, borderRadius:'50%', background:'var(--accent)', animation:`pulse ${0.6+i*0.15}s ease-in-out infinite` }} />)}
                </div>
              )}
            </div>

            <div style={{ display:'flex', gap:10 }}>
              <Input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask your coach anything..." onKeyDown={e=>e.key==='Enter'&&askCoach()} style={{ flex:1 }} />
              <Btn onClick={askCoach} disabled={thinking || !input.trim()}>Ask</Btn>
            </div>
          </div>
        </div>

        {/* MOOD */}
        <Card>
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, marginBottom:16 }}>😊 Daily Mood Check-In</div>
          <div style={{ display:'flex', gap:10 }}>
            {MOODS.map(m => (
              <div key={m.label} onClick={() => logMood(m)} style={{ flex:1, textAlign:'center', cursor:'pointer' }}>
                <div style={{
                  fontSize:28, padding:'12px 6px', borderRadius:14,
                  border: `1px solid ${selectedMood===m.label ? 'var(--gold)' : 'var(--border)'}`,
                  background: selectedMood===m.label ? 'rgba(252,208,92,0.1)' : 'var(--surface2)',
                  transition:'all 0.2s', marginBottom:6,
                  transform: selectedMood===m.label ? 'scale(1.1)' : 'scale(1)'
                }}>{m.emoji}</div>
                <div style={{ fontSize:10, color: selectedMood===m.label ? 'var(--gold)' : 'var(--text-dim)' }}>{m.label}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* READING */}
        <Card>
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, marginBottom:16 }}>📚 Currently Reading</div>
          {[
            { title:'Atomic Habits', author:'James Clear', pct:82, icon:'📘' },
            { title:'Deep Work', author:'Cal Newport', pct:31, icon:'📗' },
            { title:'Can\'t Hurt Me', author:'David Goggins', pct:54, icon:'📕' },
          ].map(b => (
            <div key={b.title} style={{ display:'flex', gap:12, marginBottom:14, alignItems:'flex-start' }}>
              <div style={{ width:36, height:48, background:'var(--surface2)', borderRadius:4, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>{b.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:500, fontSize:13 }}>{b.title}</div>
                <div style={{ fontSize:11, color:'var(--text-dim)', marginBottom:6 }}>{b.author}</div>
                <div style={{ background:'var(--surface2)', borderRadius:100, height:5, overflow:'hidden' }}>
                  <div style={{ width:`${b.pct}%`, height:'100%', background:'var(--accent)', borderRadius:100 }} />
                </div>
                <div style={{ fontSize:10, color:'var(--accent)', marginTop:3, fontFamily:'JetBrains Mono,monospace' }}>{b.pct}%</div>
              </div>
            </div>
          ))}
        </Card>

        {/* HABITS */}
        <div style={{ gridColumn:'1/-1' }}>
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16, marginBottom:14, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            🔁 Daily Habit Tracker
            <span style={{ fontFamily:'JetBrains Mono,monospace', fontSize:13, color: doneHabitsCount===habits.length && habits.length>0 ? 'var(--accent3)' : 'var(--text-dim)' }}>
              {doneHabitsCount}/{habits.length} today
            </span>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:20 }}>
            {habits.map(h => (
              <div key={h._id} style={{
                background:'var(--surface)', border:`1px solid ${h.doneToday ? 'var(--accent3)' : 'var(--border)'}`,
                borderRadius:16, padding:18, cursor: h.doneToday ? 'default' : 'pointer',
                transition:'all 0.2s', background: h.doneToday ? 'rgba(92,252,157,0.04)' : 'var(--surface)',
                position:'relative'
              }} onClick={() => completeHabit(h)}
              onMouseEnter={e => !h.doneToday && (e.currentTarget.style.borderColor='var(--accent)')}
              onMouseLeave={e => !h.doneToday && (e.currentTarget.style.borderColor='var(--border)')}>
                <button onClick={e=>{e.stopPropagation();deleteHabit(h._id);}} style={{ position:'absolute', top:10, right:10, background:'transparent', border:'none', color:'var(--text-muted)', fontSize:14, cursor:'pointer', opacity:0.5 }}>✕</button>
                <div style={{ fontSize:28, marginBottom:10 }}>{h.icon}</div>
                <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:14, marginBottom:5 }}>{h.name}</div>
                <div style={{ fontSize:12, color:'var(--text-dim)' }}>
                  🔥 <span style={{ color:'var(--gold)' }}>{h.streak}</span> day streak
                </div>
                {h.doneToday && <div style={{ marginTop:8, fontSize:11, color:'var(--accent3)' }}>✅ Done today!</div>}
              </div>
            ))}
          </div>

          {/* Add habit */}
          <div style={{ display:'flex', gap:10 }}>
            <Input placeholder="New habit name..." value={newHabit} onChange={e=>setNewHabit(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addHabit()} style={{ flex:1 }} />
            <Input placeholder="Icon" value={newHabitIcon} onChange={e=>setNewHabitIcon(e.target.value)} style={{ width:80 }} />
            <Btn onClick={addHabit} style={{ flexShrink:0 }}>+ Add Habit</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
