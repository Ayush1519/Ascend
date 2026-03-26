import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import api from '../utils/api';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import { getLevelTitle } from '../utils/helpers';

export default function Analytics() {
  const { xpData } = useApp();
  const [weeklyXP, setWeeklyXP] = useState([]);
  const [fitnessHistory, setFitnessHistory] = useState([]);
  const [goals, setGoals] = useState([]);
  const [habits, setHabits] = useState([]);

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    try {
      const [w, f, g, h] = await Promise.all([
        api.get('/xp/weekly'),
        api.get('/fitness/history'),
        api.get('/goals'),
        api.get('/habits'),
      ]);
      setWeeklyXP(w.data);
      setFitnessHistory(f.data);
      setGoals(g.data);
      setHabits(h.data);
    } catch {}
  };

  const maxXP = Math.max(...weeklyXP.map(d => d.xp), 1);
  const totalWeekXP = weeklyXP.reduce((s,d) => s+d.xp, 0);
  const completedGoals = goals.filter(g => g.completed).length;
  const avgHabitStreak = habits.length ? Math.round(habits.reduce((s,h)=>s+h.streak,0)/habits.length) : 0;

  const LEVEL_ROADMAP = Array.from({length:10},(_,i)=>({
    level: i+1, title: getLevelTitle(i+1), xp: (i+1)*1000
  }));

  const ACHIEVEMENTS = [
    { icon:'🔥', name:'On Fire!', desc:'10 day streak', earned: xpData.streak >= 10 },
    { icon:'💪', name:'Iron Will', desc:'Log 7 workouts', earned: fitnessHistory.flatMap(f=>f.workouts||[]).length >= 7 },
    { icon:'📚', name:'Bookworm', desc:'Save 5 notes', earned: false },
    { icon:'🎯', name:'Goal Crusher', desc:'Complete 5 goals', earned: completedGoals >= 5 },
    { icon:'💧', name:'Hydration Hero', desc:'Log water 7 days', earned: false },
    { icon:'⚡', name:'XP Machine', desc:'Earn 1000 total XP', earned: xpData.totalXP >= 1000 },
    { icon:'🧘', name:'Zen Master', desc:'Meditate 10 days', earned: (habits.find(h=>h.name==='Meditation')?.streak||0) >= 10 },
    { icon:'🏆', name:'Champion', desc:'Reach Level 10', earned: xpData.level >= 10 },
  ];

  return (
    <div>
      <PageHeader icon="📈" title="Growth Analytics" subtitle="Your transformation journey in numbers" />
      <div style={{ padding:'0 36px 40px' }}>

        {/* WEEKLY XP CHART */}
        <Card style={{ marginBottom:20 }}>
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, marginBottom:20 }}>
            ⚡ XP This Week — <span style={{ color:'var(--gold)' }}>{totalWeekXP} XP</span>
          </div>
          <div style={{ display:'flex', alignItems:'flex-end', gap:10, height:140 }}>
            {weeklyXP.map((d, i) => (
              <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:6, height:'100%', justifyContent:'flex-end' }}>
                <div style={{ fontFamily:'JetBrains Mono,monospace', fontSize:11, color:'var(--text-dim)' }}>{d.xp}</div>
                <div style={{
                  width:'100%', borderRadius:'6px 6px 0 0',
                  height:`${Math.max((d.xp/maxXP)*100, 4)}%`,
                  background: i===weeklyXP.length-1 ? 'linear-gradient(180deg,var(--accent),var(--accent2))' : 'var(--surface2)',
                  border: `1px solid ${i===weeklyXP.length-1 ? 'var(--accent)' : 'var(--border)'}`,
                  transition:'height 1s ease'
                }} />
                <div style={{ fontSize:11, color:'var(--text-muted)', fontFamily:'JetBrains Mono,monospace' }}>{d.day}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* WEEKLY SUMMARY */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:14, marginBottom:20 }}>
          {[
            { val: `${completedGoals}`, label:'Goals Done', color:'var(--accent3)' },
            { val: fitnessHistory.flatMap(f=>f.workouts||[]).length.toString(), label:'Workouts', color:'var(--accent2)' },
            { val: totalWeekXP.toLocaleString(), label:'XP This Week', color:'var(--gold)' },
            { val: avgHabitStreak.toString(), label:'Avg Habit Streak', color:'var(--accent)' },
            { val: `${xpData.streak}`, label:'Day Streak', color:'var(--accent3)' },
          ].map(s => (
            <Card key={s.label} style={{ textAlign:'center', padding:18 }}>
              <div style={{ fontFamily:'Syne,sans-serif', fontSize:28, fontWeight:800, color:s.color }}>{s.val}</div>
              <div style={{ fontSize:12, color:'var(--text-dim)', marginTop:4 }}>{s.label}</div>
            </Card>
          ))}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
          {/* ACHIEVEMENTS */}
          <Card>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, marginBottom:16 }}>🏆 Achievements</div>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {ACHIEVEMENTS.map(a => (
                <div key={a.name} style={{
                  display:'flex', gap:12, alignItems:'center', padding:'10px 14px',
                  background: a.earned ? 'rgba(92,252,157,0.05)' : 'var(--surface2)',
                  border: `1px solid ${a.earned ? 'rgba(92,252,157,0.3)' : 'var(--border)'}`,
                  borderRadius:12, opacity: a.earned ? 1 : 0.5
                }}>
                  <div style={{ fontSize:26 }}>{a.icon}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:600, fontSize:13 }}>{a.name}</div>
                    <div style={{ fontSize:11, color:'var(--text-dim)' }}>{a.desc}</div>
                  </div>
                  <div style={{ fontFamily:'JetBrains Mono,monospace', fontSize:11, color: a.earned ? 'var(--accent3)' : 'var(--text-muted)' }}>
                    {a.earned ? '✅ Earned' : 'Locked'}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* LEVEL ROADMAP */}
          <Card>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, marginBottom:16 }}>🌟 Level Roadmap</div>
            <div style={{ display:'flex', flexDirection:'column', gap:10, maxHeight:480, overflowY:'auto' }}>
              {LEVEL_ROADMAP.map(l => {
                const current = l.level === xpData.level;
                const done = l.level < xpData.level;
                return (
                  <div key={l.level} style={{
                    display:'flex', alignItems:'center', gap:12,
                    opacity: done ? 0.7 : current ? 1 : 0.4
                  }}>
                    <div style={{
                      width:38, height:38, borderRadius:11, flexShrink:0,
                      background: done ? 'linear-gradient(135deg,var(--accent),var(--accent2))' : current ? 'rgba(124,92,252,0.2)' : 'var(--surface2)',
                      border: `1px solid ${current ? 'var(--accent)' : done ? 'var(--accent)' : 'var(--border)'}`,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:14
                    }}>{done ? '✓' : l.level}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:14, fontWeight:500 }}>{l.title}</div>
                      <div style={{ fontSize:11, color:'var(--text-muted)', fontFamily:'JetBrains Mono,monospace' }}>{l.xp.toLocaleString()} total XP</div>
                    </div>
                    {current && <span style={{ fontSize:11, color:'var(--accent3)', fontWeight:600 }}>● You</span>}
                    {l.level === xpData.level + 1 && <span style={{ fontSize:11, color:'var(--gold)' }}>Next ↑</span>}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* HABITS TABLE */}
        {habits.length > 0 && (
          <Card style={{ marginTop:20 }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, marginBottom:16 }}>🔁 Habit Performance</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:12 }}>
              {habits.map(h => (
                <div key={h._id} style={{ background:'var(--surface2)', borderRadius:12, padding:'14px 16px', display:'flex', gap:12, alignItems:'center' }}>
                  <div style={{ fontSize:24 }}>{h.icon}</div>
                  <div>
                    <div style={{ fontWeight:500, fontSize:13 }}>{h.name}</div>
                    <div style={{ fontSize:11, color:'var(--text-dim)', marginTop:3 }}>
                      🔥 <span style={{ color:'var(--gold)' }}>{h.streak}</span> streak · Best: {h.longestStreak}
                    </div>
                    <div style={{ background:'var(--border)', borderRadius:100, height:4, marginTop:6, overflow:'hidden' }}>
                      <div style={{ width:`${Math.min((h.streak/30)*100, 100)}%`, height:'100%', background:'var(--accent)', borderRadius:100 }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
