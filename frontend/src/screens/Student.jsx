import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { socket } from '../api/socket';
import { setCurrent, setResults } from '../slices/pollSlice';
import { setStudent } from '../slices/userSlice';
import ChatWidget from '../ui/ChatWidget';
import PollResults from '../ui/PollResults';

const makeStudentId = (name)=> `${name.replace(/\s+/g,'_')}_${Math.floor(Math.random()*10000)}`;

export default function Student() {
  const dispatch = useDispatch();
  const poll = useSelector(s=>s.poll.current);
  const [timeLeft, setTimeLeft] = useState(0);
  const [selected, setSelected] = useState(null);
  const [name, setName] = useState(localStorage.getItem('studentName') || '');

  useEffect(()=>{
    if (name) {
      const sid = localStorage.getItem('studentId') || makeStudentId(name);
      dispatch(setStudent({ name, studentId: sid }));
      socket.emit('register', { role: 'student', name, studentId: sid });
    }
  }, [name, dispatch]);

  useEffect(()=>{
    socket.on('newPoll', p => {
      dispatch(setCurrent(p));
      setSelected(null);
      if (p?.expiresAt) {
        const left = Math.max(0, Math.ceil((p.expiresAt - Date.now())/1000));
        setTimeLeft(left);
      }
    });
    socket.on('updateResults', r => dispatch(setResults(r)));
    socket.on('finalResults', r => dispatch(setResults(r)));
    socket.on('kicked', ()=>{
      alert('You have been removed by the teacher');
      localStorage.clear();
      window.location.reload();
    });
    const iv = setInterval(()=> setTimeLeft(t => (t>0?t-1:0)), 1000);
    return ()=>{
      socket.off('newPoll'); socket.off('updateResults'); socket.off('finalResults'); socket.off('kicked');
      clearInterval(iv);
    };
  }, [dispatch]);

  const submit = ()=>{
    const sid = localStorage.getItem('studentId');
    if (selected===null) return alert('Select an option');
    socket.emit('submitAnswer', { studentId: sid, answerIndex: selected });
  };

  if (!name) {
    return (
      <div className="card" style={{maxWidth:520}}>
        <h3 className="sectionTitle">Enter your name</h3>
        <div className="stack">
          <input type="text" placeholder="Your name" onChange={e=>setName(e.target.value)} />
          <button className="btn">Continue</button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid">
      <div className="card">
        <h3 className="sectionTitle">Live Poll</h3>
        {!poll ? (
          <p style={{color:'#9ca3af'}}>Waiting for the teacher to start a poll…</p>
        ) : (
          <div>
            <div className="pill" style={{display:'inline-block', marginBottom:8}}>Time left: {timeLeft}s</div>
            <h2 style={{marginTop:0}}>{poll.question}</h2>
            <div className="stack" style={{marginTop:8}}>
              {poll.options.map((o,i)=> (
                <label key={i} className="pill" style={{display:'inline-flex', alignItems:'center', gap:8, cursor:'pointer'}}>
                  <input type="radio" name="opt" checked={selected===i} onChange={()=>setSelected(i)} />
                  {o}
                </label>
              ))}
            </div>
            <div style={{marginTop:12}}>
              <button className="btn success" onClick={submit}>Submit Answer</button>
            </div>

            <div style={{marginTop:18}}>
              <h3 className="sectionTitle">Results</h3>
              <PollResults />
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="sectionTitle">Class Chat</h3>
        <ChatWidget role="student" />
      </div>
    </div>
  );
}
