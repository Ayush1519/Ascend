import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import api from '../utils/api';
import Btn from '../components/Btn';
import Input from '../components/Input';
import PageHeader from '../components/PageHeader';
import { timeAgo } from '../utils/helpers';

const TAGS = ['💡 Insight','✅ Win','⚠️ Challenge','📌 Action','🎯 Goal','💪 Fitness','🧠 Mind'];

export default function Notes() {
  const { gainXP } = useApp();
  const [notes, setNotes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState([]);
  const [saving, setSaving] = useState(false);
  const [isNew, setIsNew] = useState(true);

  useEffect(() => { loadNotes(); }, []);

  const loadNotes = async () => {
    try { const { data } = await api.get('/notes'); setNotes(data); } catch {}
  };

  const selectNote = (note) => {
    setSelected(note);
    setTitle(note.title);
    setBody(note.body);
    setTags(note.tags || []);
    setIsNew(false);
  };

  const newNote = () => {
    setSelected(null);
    setTitle('');
    setBody('');
    setTags([]);
    setIsNew(true);
  };

  const saveNote = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (isNew) {
        const { data } = await api.post('/notes', { title, body, tags });
        setNotes(p => [data, ...p]);
        setSelected(data);
        setIsNew(false);
        await gainXP('note_save', `Note: ${title}`);
      } else {
        const { data } = await api.patch(`/notes/${selected._id}`, { title, body, tags });
        setNotes(p => p.map(n => n._id === selected._id ? data : n));
        setSelected(data);
      }
    } catch {}
    setSaving(false);
  };

  const deleteNote = async (id) => {
    try {
      await api.delete(`/notes/${id}`);
      setNotes(p => p.filter(n => n._id !== id));
      if (selected?._id === id) newNote();
    } catch {}
  };

  const toggleTag = (tag) => {
    setTags(p => p.includes(tag) ? p.filter(t=>t!==tag) : [...p, tag]);
  };

  const insertTag = (tag) => {
    setBody(p => p + (p ? '\n\n' : '') + tag + ': ');
  };

  const wordCount = body.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div>
      <PageHeader icon="📓" title="Daily Notes & Reflections" subtitle="Document your thoughts, progress, and insights" />
      <div style={{ padding:'0 36px 40px' }}>
        <div style={{ display:'grid', gridTemplateColumns:'280px 1fr', gap:20 }}>

          {/* SIDEBAR */}
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:18, overflow:'hidden', maxHeight:'75vh', display:'flex', flexDirection:'column' }}>
            <div style={{ padding:'16px 16px 12px', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink:0 }}>
              <span style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:14 }}>Notes ({notes.length})</span>
              <Btn onClick={newNote} style={{ padding:'6px 12px', fontSize:12 }}>+ New</Btn>
            </div>
            <div style={{ overflow:'auto', flex:1 }}>
              {notes.length === 0 && <div style={{ padding:20, color:'var(--text-muted)', fontSize:13, textAlign:'center' }}>No notes yet. Create your first one!</div>}
              {notes.map(note => (
                <div key={note._id} onClick={() => selectNote(note)} style={{
                  padding:'13px 16px', borderBottom:'1px solid var(--border)',
                  cursor:'pointer', transition:'background 0.15s',
                  background: selected?._id === note._id ? 'rgba(124,92,252,0.1)' : 'transparent',
                  borderLeft: selected?._id === note._id ? '3px solid var(--accent)' : '3px solid transparent',
                }}
                onMouseEnter={e => selected?._id!==note._id && (e.currentTarget.style.background='rgba(124,92,252,0.04)')}
                onMouseLeave={e => selected?._id!==note._id && (e.currentTarget.style.background='transparent')}>
                  <div style={{ fontWeight:500, fontSize:14, marginBottom:4, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{note.title}</div>
                  <div style={{ fontSize:12, color:'var(--text-dim)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{note.body?.substring(0,60) || 'Empty note...'}</div>
                  <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:5, fontFamily:'JetBrains Mono,monospace' }}>{timeAgo(note.createdAt)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* EDITOR */}
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:18, padding:28, display:'flex', flexDirection:'column', minHeight:500 }}>
            {/* TOOLBAR */}
            <div style={{ display:'flex', gap:7, paddingBottom:16, marginBottom:16, borderBottom:'1px solid var(--border)', flexWrap:'wrap', alignItems:'center' }}>
              {TAGS.map(t => (
                <button key={t} onClick={() => insertTag(t)} style={{
                  padding:'5px 12px', background: tags.includes(t) ? 'rgba(124,92,252,0.2)' : 'var(--surface2)',
                  border: `1px solid ${tags.includes(t) ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius:8, cursor:'pointer', fontSize:12, color: tags.includes(t) ? 'var(--accent)' : 'var(--text-dim)',
                  transition:'all 0.15s'
                }} onClick={() => { insertTag(t); toggleTag(t); }}>{t}</button>
              ))}
              <div style={{ marginLeft:'auto', display:'flex', gap:8 }}>
                {selected && <Btn variant="outline" onClick={() => deleteNote(selected._id)} style={{ padding:'6px 12px', fontSize:12, color:'var(--accent2)', borderColor:'var(--accent2)' }}>Delete</Btn>}
                <Btn onClick={saveNote} style={{ padding:'7px 16px', fontSize:13 }} disabled={saving}>
                  {saving ? 'Saving...' : isNew ? 'Save +40 XP' : 'Update'}
                </Btn>
              </div>
            </div>

            {/* TITLE */}
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Note title..."
              style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:24, background:'transparent', border:'none', color:'var(--text)', width:'100%', outline:'none', marginBottom:16 }} />

            {/* BODY */}
            <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Start writing your thoughts, reflections, and insights..."
              style={{
                background:'transparent', border:'none', color:'var(--text)', width:'100%',
                outline:'none', fontFamily:'DM Sans,sans-serif', fontSize:15, lineHeight:1.75,
                resize:'none', flex:1, minHeight:300
              }} />

            {/* FOOTER */}
            <div style={{ marginTop:16, paddingTop:12, borderTop:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div style={{ fontSize:12, color:'var(--text-muted)', fontFamily:'JetBrains Mono,monospace' }}>~{wordCount} words</div>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                {tags.map(t => (
                  <span key={t} style={{ padding:'3px 10px', background:'rgba(124,92,252,0.1)', border:'1px solid rgba(124,92,252,0.3)', borderRadius:20, fontSize:11, color:'var(--accent)' }}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
