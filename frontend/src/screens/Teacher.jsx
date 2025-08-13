import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { socket } from '../api/socket';
import { setCurrent, setHistory, setResults, setStudents } from '../slices/pollSlice';
import PollResults from '../ui/PollResults';
import ChatWidget from '../ui/ChatWidget';

export default function Teacher() {
  const dispatch = useDispatch();
  const { results, students, history } = useSelector(s=>s.poll);

  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['','']);
  const [timeLimit, setTimeLimit] = useState(60);

  useEffect(()=>{
    socket.emit('register', { role: 'teacher' });
    socket.on('currentPoll', p => dispatch(setCurrent(p)));
    socket.on('pollHistory', h => dispatch(setHistory(h)));
    socket.on('studentList', list => dispatch(setStudents(list)));
    socket.on('updateResults', r => dispatch(setResults(r)));
    socket.on('finalResults', r => dispatch(setResults(r)));
    return () => {
      socket.off('currentPoll'); socket.off('pollHistory'); socket.off('studentList');
      socket.off('updateResults'); socket.off('finalResults');
    };
  }, [dispatch]);

  const addOption = () => setOptions(o=>[...o,'']);
  const setOpt = (i,val)=> setOptions(o=> o.map((x,idx)=> idx===i ? val : x));

  const createPoll = ()=>{
    const clean = options.map(o=>o.trim()).filter(Boolean);
    if (!question.trim() || clean.length<2) return alert('Add a question and at least two options');
    socket.emit('createPoll', { question, options: clean, timeLimitSeconds: Number(timeLimit) });
    setQuestion(''); setOptions(['','']);
  };

  const removeStudent = (studentId)=> socket.emit('removeStudent', { studentId });

  return (
    <div className="grid">
      <div className="card">
        <h3 className="sectionTitle">Create Poll</h3>
        <label className="label">Question</label>
        <input type="text" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Type your question" />

        <div style={{marginTop:12}}>
          <label className="label">Options</label>
          {options.map((o,i)=>(
            <input key={i} type="text" value={o} onChange={e=>setOpt(i,e.target.value)} placeholder={`Option ${i+1}`} style={{marginBottom:8}} />
          ))}
          <div className="stack">
            <button className="btn secondary" onClick={addOption}>+ Add option</button>
            <div style={{display:'flex', alignItems:'center', gap:8}}>
              <span className="label" style={{margin:0}}>Time Limit (sec)</span>
              <input type="number" value={timeLimit} onChange={e=>setTimeLimit(e.target.value)} style={{width:100}}/>
            </div>
            <button className="btn success" onClick={createPoll}>Launch Poll</button>
          </div>
        </div>

        <div style={{marginTop:18}}>
          <h3 className="sectionTitle">Live Results</h3>
          <PollResults />
        </div>
      </div>

      <div className="card">
        <h3 className="sectionTitle">Participants ({students.length})</h3>
        <ul className="list">
          {students.map(s=> (
            <li key={s.studentId}>
              <span>{s.name}</span>
              <button className="btn warn" onClick={()=>removeStudent(s.studentId)}>Remove</button>
            </li>
          ))}
        </ul>

        <div style={{marginTop:18}}>
          <h3 className="sectionTitle">Chat</h3>
          <ChatWidget role="teacher" />
        </div>

        <div style={{marginTop:18}}>
          <h3 className="sectionTitle">Past Polls</h3>
          <ul className="list">
            {history.map(h => (
              <li key={h.id}>
                <span style={{maxWidth:220, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{h.question}</span>
                <span className="pill">{new Date(h.createdAt).toLocaleTimeString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
