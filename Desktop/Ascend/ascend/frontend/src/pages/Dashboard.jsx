import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { QUOTES, getLevelTitle, timeAgo } from '../utils/helpers';
import Card from '../components/Card';
import Btn from '../components/Btn';
import Input from '../components/Input';

const DAILY_GOALS_KEY = 'ascend_daily_goals';
const todayKey = () => new Date().toISOString().split('T')[0];

export default function Dashboard() {
  const { user, xpData, gainXP, notify } = useApp();
  const navigate = useNavigate();
  const [fitnessData, setFitnessData] = useState({ calories:0, steps:0, water:0, sleep:0 });
  const [dailyGoals, setDailyGoals] = useState([]);
  const [newGoal, setNewGoal] = useState('');
  const [quote] = useState(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  const [greeting, setGreeting] = useState('morning');

  useEffect(() => {
    const h = new Date().getHours();
    if (h >= 12 && h < 17) setGreeting('afternoon');
    else if (h >= 17) setGreeting('evening');
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data } = await api.get('/fitness');
      setFitnessData({ calories: data.calories||0, steps: data.steps||0, water: data.water||0, sleep: data.sleep||0 });
    } catch {}
    // Load daily goals from localStorage (they reset daily)
    const stored = JSON.parse(localStorage.getItem(DAILY_GOALS_KEY) || '{}');
    if (stored.date === todayKey()) {
      setDailyGoals(stored.goals);
    } else {
      const defaults = [
        { id:1, text:'Morning meditation (10 min)', done:false, xp:50 },
        { id:2, text:'Workout session', done:false, xp:75 },
        { id:3, text:'Read for 20 minutes', done:false, xp:30 },
        { id:4, text:'Drink 8 glasses of water', done:false, xp:25 },
        { id:5, text:'Write in daily journal', done:false, xp:40 },
        { id:6, text:'Learn something new', done:false, xp:60 },
      ];
      setDailyGoals(defaults);
      localStorage.setItem(DAILY_GOALS_KEY, JSON.stringify({ date: todayKey(), goals: defaults }));
    }
  };

  const saveDailyGoals = (goals) => {
    localStorage.setItem(DAILY_GOALS_KEY, JSON.stringify({ date: todayKey(), goals }));
    setDailyGoals(goals);
  };

  const toggleGoal = async (goal) => {
    if (goal.done) return;
    const updated = dailyGoals.map(g => g.id === goal.id ? { ...g, done: true } : g);
    saveDailyGoals(updated);
    await gainXP('daily_goal', goal.text, goal.xp);
    const allDone = updated.every(g => g.done);
    if (allDone) { setTimeout(() => gainXP('goal_complete', 'All daily goals complete! Bonus!', 100), 400); }
  };

  const addDailyGoal = async () => {
    if (!newGoal.trim()) return;
    const goal = { id: Date.now(), text: newGoal.trim(), done: false, xp: 35 };
    const updated = [...dailyGoals, goal];
    saveDailyGoals(updated);
    setNewGoal('');
  };

  const setWater = async (count) => {
    try {
      await api.post('/fitness/water', { water: count });
      setFitnessData(p => ({ ...p, water: count }));
      await gainXP('water_glass', `Water: ${count}/8 glasses`, 5);
    } catch {}
  };

  const pct = Math.min((xpData.currentXP / 1000) * 100, 100);
  const doneDailyGoals = dailyGoals.filter(g => g.done).length;

  // Build streak calendar (last 14 days)
  const streakDays = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    const ds = d.toISOString().split('T')[0];
    const isToday = i === 13;
    const isDone = xpData.streakHistory?.some(sh => new Date(sh).toISOString().split('T')[0] === ds);
    return { label: d.toLocaleDateString('en',{weekday:'narrow'}), isDone, isToday };
  });

  return (
    <div style={{ padding:'36px', maxWidth:1200 }} className="fade-up">
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:32 }}>
        <div>
          <div style={{ fontFamily:'Syne,sans-serif', fontSize:32, fontWeight:800, lineHeight:1.1 }}>
            Good <span style={{ color:'var(--accent)' }}>{greeting}</span>, {user?.name?.split(' ')[0]} 👋
          </div>
          <div style={{ color:'var(--text-dim)', marginTop:6, fontSize:15 }}>Your journey continues. Every day counts.</div>
        </div>
        <div style={{ fontFamily:'JetBrains Mono,monospace', fontSize:12, color:'var(--text-dim)', background:'var(--surface)', border:'1px solid var(--border)', padding:'8px 16px', borderRadius:20 }}>
          {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
        </div>
      </div>

      {/* LEVEL CARD */}
      <div style={{
        background:'linear-gradient(135deg, var(--surface) 0%, rgba(124,92,252,0.08) 100%)',
        border:'1px solid var(--border)', borderRadius:24, padding:28, marginBottom:28,
        position:'relative', overflow:'hidden'
      }}>
        <div style={{ position:'absolute', top:'-50%', right:'-10%', width:260, height:260, background:'radial-gradient(circle, rgba(124,92,252,0.12) 0%, transparent 70%)', pointerEvents:'none' }} />
        <div style={{ display:'flex', alignItems:'center', gap:20, marginBottom:18 }}>
          <div style={{ width:64, height:64, background:'linear-gradient(135deg,var(--accent),var(--accent2))', borderRadius:18, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:22, color:'white', boxShadow:'0 8px 24px rgba(124,92,252,0.4)', flexShrink:0 }}>
            {xpData.level}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:20, marginBottom:4 }}>{xpData.levelTitle}</div>
            <div style={{ color:'var(--text-dim)', fontSize:14 }}>
              🔥 <strong style={{ color:'var(--gold)' }}>{xpData.streak}-day</strong> streak — keep pushing!
            </div>
          </div>
          <div style={{ textAlign:'right' }}>
            <div style={{ fontFamily:'JetBrains Mono,monospace', fontSize:11, color:'var(--text-dim)' }}>TOTAL XP</div>
            <div style={{ fontFamily:'Syne,sans-serif', fontSize:30, fontWeight:800, color:'var(--gold)' }}>{xpData.totalXP.toLocaleString()}</div>
          </div>
        </div>
        <div style={{ background:'var(--surface2)', borderRadius:100, height:8, overflow:'hidden' }}>
          <div style={{ width:`${pct}%`, height:'100%', background:'linear-gradient(90deg,var(--accent),var(--accent2))', borderRadius:100, transition:'width 1s ease', boxShadow:'0 0 12px var(--glow)' }} />
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:8, fontFamily:'JetBrains Mono,monospace', fontSize:11, color:'var(--text-dim)' }}>
          <span>{xpData.currentXP} XP</span>
          <span>Level {xpData.level + 1} at 1000 XP</span>
        </div>
      </div>

      {/* STATS ROW */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:28 }}>
        {[
          { icon:'🔥', val: fitnessData.calories.toLocaleString(), label:'Cal Burned', delta:'↑ Track in Fitness', color:'var(--accent2)' },
          { icon:'👣', val: fitnessData.steps.toLocaleString(), label:'Steps Today', delta:'Goal: 10,000', color:'var(--accent3)' },
          { icon:'💧', val: `${fitnessData.water}/8`, label:'Water Glasses', delta:'Stay hydrated!', color:'#5cd4fc' },
          { icon:'😴', val: `${fitnessData.sleep}h`, label:'Sleep', delta:'Goal: 8 hours', color:'var(--accent)' },
        ].map(s => (
          <Card key={s.label} style={{ cursor:'pointer', transition:'all 0.2s' }} className="fade-up"
            onClick={() => navigate('/fitness')}>
            <div style={{ fontSize:22, marginBottom:10 }}>{s.icon}</div>
            <div style={{ fontFamily:'Syne,sans-serif', fontSize:26, fontWeight:800, color:s.color }}>{s.val}</div>
            <div style={{ fontSize:12, color:'var(--text-dim)', marginTop:4, textTransform:'uppercase', letterSpacing:'0.5px' }}>{s.label}</div>
            <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:6, fontFamily:'JetBrains Mono,monospace' }}>{s.delta}</div>
          </Card>
        ))}
      </div>

      {/* TWO COLUMN */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        {/* DAILY GOALS */}
        <Card>
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16, marginBottom:4, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            🎯 Daily Goals
            <span style={{ fontFamily:'JetBrains Mono,monospace', fontSize:12, color: doneDailyGoals===dailyGoals.length ? 'var(--accent3)' : 'var(--text-dim)' }}>
              {doneDailyGoals}/{dailyGoals.length}
            </span>
          </div>
          <div style={{ marginBottom:16 }}>
            <div style={{ background:'var(--surface2)', borderRadius:100, height:4, overflow:'hidden' }}>
              <div style={{ width:`${dailyGoals.length ? (doneDailyGoals/dailyGoals.length)*100 : 0}%`, height:'100%', background:'var(--accent3)', borderRadius:100, transition:'width 0.5s ease' }} />
            </div>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
            {dailyGoals.map(g => (
              <div key={g.id} onClick={() => toggleGoal(g)} style={{
                display:'flex', alignItems:'center', gap:12, padding:'11px 0',
                borderBottom:'1px solid var(--border)', cursor: g.done ? 'default' : 'pointer',
                transition:'opacity 0.2s', opacity: g.done ? 0.65 : 1
              }}>
                <div style={{
                  width:22, height:22, borderRadius:6, border:`2px solid ${g.done ? 'var(--accent3)' : 'var(--border)'}`,
                  background: g.done ? 'var(--accent3)' : 'transparent',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:12, flexShrink:0, color:'#0a0a0f', transition:'all 0.2s'
                }}>{g.done ? '✓' : ''}</div>
                <div style={{ flex:1, fontSize:14, textDecoration: g.done ? 'line-through' : 'none', color: g.done ? 'var(--text-dim)' : 'var(--text)' }}>{g.text}</div>
                <div style={{ fontFamily:'JetBrains Mono,monospace', fontSize:11, color:'var(--gold)' }}>+{g.xp} XP</div>
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:8, marginTop:14 }}>
            <Input placeholder="Add a daily goal..." value={newGoal} onChange={e => setNewGoal(e.target.value)}
              onKeyDown={e => e.key==='Enter' && addDailyGoal()} style={{ flex:1 }} />
            <Btn onClick={addDailyGoal} style={{ padding:'10px 16px', flexShrink:0 }}>Add</Btn>
          </div>
        </Card>

        {/* RIGHT COLUMN */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* STREAK */}
          <Card>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16, marginBottom:16 }}>🗓️ Activity Streak</div>
            <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
              {streakDays.map((d, i) => (
                <div key={i} style={{
                  width:30, height:30, borderRadius:7,
                  background: d.isDone ? 'var(--accent)' : 'var(--surface2)',
                  border: `1px solid ${d.isToday ? 'var(--gold)' : d.isDone ? 'var(--accent)' : 'var(--border)'}`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:9, color: d.isDone ? 'white' : d.isToday ? 'var(--gold)' : 'var(--text-muted)',
                  fontFamily:'JetBrains Mono,monospace'
                }}>{d.label}</div>
              ))}
            </div>
            <div style={{ marginTop:12, color:'var(--text-dim)', fontSize:13 }}>
              🔥 <strong style={{ color:'var(--gold)' }}>{xpData.streak}</strong> days in a row — incredible!
            </div>
          </Card>

          {/* QUOTE */}
          <div style={{ background:'linear-gradient(135deg,rgba(252,208,92,0.05),transparent)', border:'1px solid rgba(252,208,92,0.2)', borderLeft:'3px solid var(--gold)', borderRadius:16, padding:'18px 22px' }}>
            <div style={{ fontStyle:'italic', fontSize:15, lineHeight:1.6, marginBottom:8 }}>"{quote.text}"</div>
            <div style={{ fontSize:13, color:'var(--gold)' }}>— {quote.author}</div>
          </div>

          {/* WATER */}
          <Card>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, marginBottom:14 }}>💧 Water Tracker</div>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {Array.from({length:8},(_,i)=>(
                <div key={i} onClick={() => setWater(i+1)} style={{
                  width:38, height:46, cursor:'pointer', display:'flex',
                  alignItems:'center', justifyContent:'center', fontSize:26,
                  filter: i < fitnessData.water ? 'none' : 'grayscale(1) opacity(0.28)',
                  transition:'all 0.2s', transform: i < fitnessData.water ? 'scale(1)' : 'scale(0.85)'
                }}>💧</div>
              ))}
            </div>
            <div style={{ marginTop:8, fontSize:13, color:'var(--text-dim)' }}>{fitnessData.water} of 8 glasses today</div>
          </Card>
        </div>
      </div>
    </div>
  );
}
