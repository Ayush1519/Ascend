import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import api from '../utils/api';
import Card from '../components/Card';
import Btn from '../components/Btn';
import Input from '../components/Input';
import PageHeader from '../components/PageHeader';

const WORKOUTS = [
  { type:'Running', icon:'🏃', cal:450 },
  { type:'Weight Training', icon:'🏋️', cal:350 },
  { type:'Yoga', icon:'🧘', cal:200 },
  { type:'Cycling', icon:'🚴', cal:500 },
  { type:'Swimming', icon:'🏊', cal:400 },
  { type:'HIIT', icon:'⚡', cal:600 },
];

function Ring({ value, max, color, label, sublabel, icon }) {
  const r = 36, circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  const offset = circ * (1 - pct);
  return (
    <Card style={{ textAlign:'center' }}>
      <div style={{ width:90, height:90, margin:'0 auto 12px', position:'relative' }}>
        <svg viewBox="0 0 90 90" width="90" height="90" style={{ transform:'rotate(-90deg)' }}>
          <circle cx="45" cy="45" r={r} fill="none" stroke="var(--surface2)" strokeWidth="8" />
          <circle cx="45" cy="45" r={r} fill="none" stroke={color} strokeWidth="8"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition:'stroke-dashoffset 1s ease' }} />
        </svg>
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column' }}>
          <span style={{ fontSize:18 }}>{icon}</span>
          <span style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:13 }}>{value}</span>
        </div>
      </div>
      <div style={{ fontSize:13, color:'var(--text-dim)' }}>{label}</div>
      <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:4 }}>Goal: {sublabel}</div>
    </Card>
  );
}

export default function Fitness() {
  const { gainXP, notify } = useApp();
  const [fitness, setFitness] = useState({ calories:0, steps:0, activeMin:0, water:0, sleep:0, workouts:[], foods:[] });
  const [loggedWorkouts, setLoggedWorkouts] = useState(new Set());
  const [food, setFood] = useState({ name:'', calories:'' });
  const [stats, setStats] = useState({ steps:'', sleep:'', activeMin:'' });
  const [watchStatus, setWatchStatus] = useState('disconnected');
  const [btError, setBtError] = useState('');
  const [hr, setHr] = useState(72);
  const hrRef = useRef(null);

  useEffect(() => {
    loadFitness();
    hrRef.current = setInterval(() => setHr(68 + Math.floor(Math.random() * 15)), 3000);
    return () => clearInterval(hrRef.current);
  }, []);

  const loadFitness = async () => {
    try {
      const { data } = await api.get('/fitness');
      setFitness(data);
      const logged = new Set((data.workouts||[]).map(w => w.type));
      setLoggedWorkouts(logged);
    } catch {}
  };

  const connectBluetooth = async () => {
    setBtError('');
    if (!navigator.bluetooth) {
      setBtError('Web Bluetooth is not supported in this browser. Use Chrome on desktop or Android.');
      return;
    }
    try {
      setWatchStatus('connecting');
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['heart_rate', 'battery_service', 'device_information']
      });
      setWatchStatus(`connected:${device.name || 'Device'}`);
      notify(`⌚ Connected to ${device.name || 'Bluetooth Device'}!`);
      await gainXP('habit_done', 'Connected smart watch', 20);
      try {
        const server = await device.gatt.connect();
        const service = await server.getPrimaryService('heart_rate');
        const characteristic = await service.getCharacteristic('heart_rate_measurement');
        await characteristic.startNotifications();
        characteristic.addEventListener('characteristicvaluechanged', (event) => {
          const value = event.target.value;
          const heartRate = value.getUint8(1);
          setHr(heartRate);
        });
      } catch {}
    } catch (err) {
      if (err.name !== 'NotFoundError') setBtError(err.message);
      setWatchStatus('disconnected');
    }
  };

  const logWorkout = async (w) => {
    if (loggedWorkouts.has(w.type)) return;
    try {
      const { data } = await api.post('/fitness/workout', { type: w.type, duration: 60, calories: w.cal });
      setFitness(data);
      setLoggedWorkouts(prev => new Set([...prev, w.type]));
      await gainXP('workout_log', `${w.type} logged`);
    } catch {}
  };

  const addFood = async () => {
    if (!food.name || !food.calories) return;
    try {
      const { data } = await api.post('/fitness/food', { name: food.name, calories: parseInt(food.calories) });
      setFitness(data);
      setFood({ name:'', calories:'' });
      await gainXP('food_log', `Logged: ${food.name}`);
    } catch {}
  };

  const updateStats = async () => {
    try {
      const update = {};
      if (stats.steps) update.steps = parseInt(stats.steps);
      if (stats.sleep) update.sleep = parseFloat(stats.sleep);
      if (stats.activeMin) update.activeMin = parseInt(stats.activeMin);
      if (!Object.keys(update).length) return;
      const { data } = await api.post('/fitness/update', update);
      setFitness(data);
      setStats({ steps:'', sleep:'', activeMin:'' });
      notify('✅ Stats updated!');
    } catch {}
  };

  const totalFoodCal = (fitness.foods||[]).reduce((s,f)=>s+(f.calories||0), 0);
  const isConnected = watchStatus.startsWith('connected');

  return (
    <div>
      <PageHeader icon="💪" title="Fitness Hub" subtitle="Track workouts, calories, and sync with your smart watch" />
      <div style={{ padding:'0 36px 40px' }}>

        {/* WATCH CONNECT */}
        <div style={{
          background:'linear-gradient(135deg,#1a1a26,#0d0d1a)', border:`1px solid ${isConnected?'var(--accent3)':'var(--border)'}`,
          borderRadius:24, padding:28, marginBottom:24, display:'flex', alignItems:'center', gap:24, position:'relative', overflow:'hidden'
        }}>
          <div style={{ position:'absolute', right:-40, top:-40, width:200, height:200, background:'radial-gradient(circle,rgba(92,252,157,0.08),transparent 70%)', pointerEvents:'none' }} />
          <div style={{ fontSize:56 }} className="pulse-anim">⌚</div>
          <div style={{ flex:1 }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:20, marginBottom:6 }}>Smart Watch Integration</div>
            <div style={{ color:'var(--text-dim)', fontSize:14, marginBottom:14 }}>Connect via Bluetooth — Apple Watch, Fitbit, Garmin, Samsung & more</div>
            {btError && <div style={{ color:'var(--accent2)', fontSize:13, marginBottom:10, background:'rgba(252,92,125,0.1)', padding:'8px 14px', borderRadius:10 }}>⚠️ {btError}</div>}
            <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
              <Btn onClick={connectBluetooth} variant={isConnected ? 'success' : 'primary'} disabled={watchStatus==='connecting'}>
                {watchStatus==='connecting' ? '🔄 Scanning...' : isConnected ? `✅ ${watchStatus.replace('connected:','')}` : '🔵 Connect via Bluetooth'}
              </Btn>
              {isConnected && <Btn variant="outline" onClick={() => setWatchStatus('disconnected')} style={{ fontSize:12, padding:'8px 14px' }}>Disconnect</Btn>}
            </div>
          </div>
          <div style={{ textAlign:'right', flexShrink:0 }}>
            <div style={{ fontSize:12, color: isConnected ? 'var(--accent3)' : 'var(--text-muted)', marginBottom:4 }}>
              {isConnected ? '● Live Syncing' : '○ Not Connected'}
            </div>
            <div style={{ fontFamily:'Syne,sans-serif', fontSize:40, fontWeight:800 }}>{hr}</div>
            <div style={{ fontSize:12, color:'var(--text-dim)' }}>BPM ❤️</div>
          </div>
        </div>

        {/* METRICS */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, marginBottom:24 }}>
          <Ring value={fitness.calories||0} max={2200} color="var(--accent2)" label="Calories Burned" sublabel="2200 kcal" icon="🔥" />
          <Ring value={fitness.steps||0} max={10000} color="var(--accent3)" label="Steps Today" sublabel="10,000 steps" icon="👣" />
          <Ring value={fitness.activeMin||0} max={60} color="var(--accent)" label="Active Minutes" sublabel="60 min" icon="⚡" />
        </div>

        {/* MANUAL STATS UPDATE */}
        <Card style={{ marginBottom:24 }}>
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, marginBottom:14 }}>📊 Update Today's Stats</div>
          <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
            <Input placeholder="Steps" type="number" value={stats.steps} onChange={e=>setStats(p=>({...p,steps:e.target.value}))} style={{ flex:1, minWidth:120 }} />
            <Input placeholder="Sleep (hrs)" type="number" step="0.5" value={stats.sleep} onChange={e=>setStats(p=>({...p,sleep:e.target.value}))} style={{ flex:1, minWidth:120 }} />
            <Input placeholder="Active mins" type="number" value={stats.activeMin} onChange={e=>setStats(p=>({...p,activeMin:e.target.value}))} style={{ flex:1, minWidth:120 }} />
            <Btn onClick={updateStats} style={{ flexShrink:0 }}>Update</Btn>
          </div>
        </Card>

        {/* WORKOUTS */}
        <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16, marginBottom:14 }}>Log Today's Workout</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:24 }}>
          {WORKOUTS.map(w => {
            const done = loggedWorkouts.has(w.type);
            return (
              <div key={w.type} onClick={() => logWorkout(w)} style={{
                background:'var(--surface)', border:`1px solid ${done?'var(--accent3)':'var(--border)'}`,
                borderRadius:16, padding:18, cursor: done ? 'default' : 'pointer',
                textAlign:'center', transition:'all 0.2s',
                background: done ? 'rgba(92,252,157,0.05)' : 'var(--surface)'
              }}
              onMouseEnter={e => !done && (e.currentTarget.style.borderColor='var(--accent)')}
              onMouseLeave={e => !done && (e.currentTarget.style.borderColor='var(--border)')}>
                <div style={{ fontSize:32, marginBottom:10 }}>{w.icon}</div>
                <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:14, marginBottom:4 }}>{w.type}</div>
                <div style={{ fontSize:12, color: done ? 'var(--accent3)' : 'var(--text-dim)' }}>
                  {done ? '✓ Logged!' : `~${w.cal} cal/hr`}
                </div>
              </div>
            );
          })}
        </div>

        {/* FOOD LOG */}
        <Card>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15 }}>🍽️ Calorie Intake Log</div>
            <div style={{ fontFamily:'JetBrains Mono,monospace', fontSize:13, color:'var(--accent2)' }}>
              Total: {totalFoodCal.toLocaleString()} kcal
            </div>
          </div>
          <div style={{ marginBottom:14 }}>
            {(fitness.foods||[]).length === 0 && <div style={{ color:'var(--text-muted)', fontSize:14, padding:'10px 0' }}>No foods logged today. Add your first meal!</div>}
            {(fitness.foods||[]).map((f,i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'12px 0', borderBottom:'1px solid var(--border)', fontSize:14 }}>
                <div>🍽️ {f.name}</div>
                <div style={{ fontFamily:'JetBrains Mono,monospace', color:'var(--accent2)' }}>{f.calories} kcal</div>
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10 }}>
            <Input placeholder="Food item..." value={food.name} onChange={e=>setFood(p=>({...p,name:e.target.value}))} style={{ flex:2 }} onKeyDown={e=>e.key==='Enter'&&addFood()} />
            <Input placeholder="Calories" type="number" value={food.calories} onChange={e=>setFood(p=>({...p,calories:e.target.value}))} style={{ flex:1 }} onKeyDown={e=>e.key==='Enter'&&addFood()} />
            <Btn onClick={addFood} style={{ flexShrink:0 }}>Log</Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}
