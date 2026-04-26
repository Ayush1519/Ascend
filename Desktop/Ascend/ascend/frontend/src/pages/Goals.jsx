import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import api from '../utils/api';
import Card from '../components/Card';
import Btn from '../components/Btn';
import Input from '../components/Input';
import PageHeader from '../components/PageHeader';
import { formatDate } from '../utils/helpers';

const CATS = {
  fitness: { label:'💪 Fitness', cls:'#5cfc9d' },
  mind:    { label:'🧠 Mental', cls:'#7c5cfc' },
  career:  { label:'💼 Career', cls:'#fcd05c' },
  health:  { label:'❤️ Health', cls:'#fc5c7d' },
  other:   { label:'⭐ Other',  cls:'#5cd4fc' },
};

export default function Goals() {
  const { gainXP } = useApp();
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState({ title:'', category:'fitness', target:'', total:100, deadline:'' });
  const [showForm, setShowForm] = useState(false);
  const [updating, setUpdating] = useState({});

  useEffect(() => { loadGoals(); }, []);

  const loadGoals = async () => {
    try { const { data } = await api.get('/goals'); setGoals(data); } catch {}
  };

  const createGoal = async () => {
    if (!form.title.trim()) return;
    try {
      const { data } = await api.post('/goals', form);
      setGoals(p => [data, ...p]);
      setForm({ title:'', category:'fitness', target:'', total:100, deadline:'' });
      setShowForm(false);
      await gainXP('goal_create', `Goal created: ${form.title}`);
    } catch {}
  };

  const updateProgress = async (goal) => {
    const val = updating[goal._id];
    if (val === undefined || val === '') return;
    try {
      const current = Math.min(parseFloat(val), goal.total);
      const completed = current >= goal.total;
      const { data } = await api.patch(`/goals/${goal._id}`, { current, completed });
      setGoals(p => p.map(g => g._id === goal._id ? data : g));
      setUpdating(p => ({ ...p, [goal._id]: '' }));
      if (completed) await gainXP('goal_complete', `Goal completed: ${goal.title}`);
    } catch {}
  };

  const deleteGoal = async (id) => {
    try { await api.delete(`/goals/${id}`); setGoals(p => p.filter(g => g._id !== id)); } catch {}
  };

  const active = goals.filter(g => !g.completed);
  const done = goals.filter(g => g.completed);

  return (
    <div>
      <PageHeader icon="🎯" title="Goal Command Center" subtitle="Set, track, and achieve your life goals" />
      <div style={{ padding:'0 36px 40px' }}>

        {/* CREATE */}
        <div style={{ marginBottom:24 }}>
          {!showForm ? (
            <Btn onClick={() => setShowForm(true)} style={{ width:'100%', justifyContent:'center', padding:14 }}>
              + Create New Goal
            </Btn>
          ) : (
            <Card>
              <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16, marginBottom:16 }}>+ New Goal</div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:12 }}>
                <Input placeholder="Goal title..." value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} style={{ gridColumn:'1/-1' }} />
                <select value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))} style={{
                  background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:12,
                  padding:'11px 16px', color:'var(--text)', fontSize:14, outline:'none'
                }}>
                  {Object.entries(CATS).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
                <Input placeholder="Target description (e.g. Run 5km)" value={form.target} onChange={e=>setForm(p=>({...p,target:e.target.value}))} />
                <Input placeholder="Total / Max value (default 100)" type="number" value={form.total} onChange={e=>setForm(p=>({...p,total:e.target.value}))} />
                <Input type="date" value={form.deadline} onChange={e=>setForm(p=>({...p,deadline:e.target.value}))} />
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <Btn onClick={createGoal}>Create Goal +20 XP</Btn>
                <Btn variant="outline" onClick={() => setShowForm(false)}>Cancel</Btn>
              </div>
            </Card>
          )}
        </div>

        {/* ACTIVE GOALS */}
        {active.length === 0 && !showForm && (
          <Card style={{ textAlign:'center', padding:48 }}>
            <div style={{ fontSize:48, marginBottom:14 }}>🎯</div>
            <div style={{ fontFamily:'Syne,sans-serif', fontSize:18, fontWeight:700, marginBottom:8 }}>No Active Goals</div>
            <div style={{ color:'var(--text-dim)' }}>Create your first goal and start your ascent!</div>
          </Card>
        )}

        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {active.map(goal => {
            const pct = Math.min((goal.current / goal.total) * 100, 100).toFixed(0);
            const cat = CATS[goal.category] || CATS.other;
            const daysLeft = goal.deadline ? Math.ceil((new Date(goal.deadline) - new Date()) / 86400000) : null;
            return (
              <Card key={goal._id} style={{ transition:'border-color 0.2s' }}
                onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(124,92,252,0.4)'}
                onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
                  <div>
                    <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:17, marginBottom:6 }}>{goal.title}</div>
                    <span style={{ padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px', background:`${cat.cls}22`, color:cat.cls }}>{cat.label}</span>
                  </div>
                  <div style={{ textAlign:'right', display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6 }}>
                    <div style={{ fontFamily:'JetBrains Mono,monospace', fontSize:24, fontWeight:700, color:cat.cls }}>{pct}%</div>
                    {daysLeft !== null && <div style={{ fontSize:11, color: daysLeft < 7 ? 'var(--accent2)' : 'var(--text-dim)' }}>{daysLeft > 0 ? `${daysLeft} days left` : 'Overdue!'}</div>}
                    {goal.target && <div style={{ fontSize:12, color:'var(--text-muted)' }}>{goal.target}</div>}
                  </div>
                </div>
                <div style={{ background:'var(--surface2)', borderRadius:100, height:6, overflow:'hidden', marginBottom:8 }}>
                  <div style={{ width:`${pct}%`, height:'100%', background:cat.cls, borderRadius:100, transition:'width 0.8s ease' }} />
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'var(--text-dim)', fontFamily:'JetBrains Mono,monospace', marginBottom:14 }}>
                  <span>{goal.current} / {goal.total} {goal.unit || ''}</span>
                  {goal.deadline && <span>{formatDate(goal.deadline)}</span>}
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  <Input type="number" placeholder="Update progress..." value={updating[goal._id]||''} onChange={e=>setUpdating(p=>({...p,[goal._id]:e.target.value}))} style={{ flex:1 }} onKeyDown={e=>e.key==='Enter'&&updateProgress(goal)} />
                  <Btn onClick={()=>updateProgress(goal)} style={{ padding:'10px 14px', fontSize:13 }}>Update</Btn>
                  <Btn variant="outline" onClick={()=>deleteGoal(goal._id)} style={{ padding:'10px 14px', fontSize:13, color:'var(--accent2)', borderColor:'var(--accent2)' }}>✕</Btn>
                </div>
              </Card>
            );
          })}
        </div>

        {/* COMPLETED */}
        {done.length > 0 && (
          <div style={{ marginTop:32 }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16, marginBottom:14, color:'var(--accent3)' }}>✅ Completed Goals ({done.length})</div>
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {done.map(goal => (
                <Card key={goal._id} style={{ opacity:0.7, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontWeight:600, fontSize:15, textDecoration:'line-through', color:'var(--text-dim)' }}>{goal.title}</div>
                    <div style={{ fontSize:12, color:'var(--accent3)', marginTop:4 }}>✅ Completed {goal.completedAt ? formatDate(goal.completedAt) : ''}</div>
                  </div>
                  <Btn variant="ghost" onClick={()=>deleteGoal(goal._id)} style={{ fontSize:18, padding:'4px 8px' }}>✕</Btn>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
