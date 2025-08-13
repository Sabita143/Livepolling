import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { socket } from '../api/socket';
import { pushMessage, setHistory } from '../slices/chatSlice';

export default function ChatWidget({ role }) {
  const dispatch = useDispatch();
  const { messages } = useSelector(s=>s.chat);
  const user = useSelector(s=>s.user);
  const [text, setText] = useState('');
  const logRef = useRef(null);

  useEffect(()=>{
    socket.on('chatHistory', h => dispatch(setHistory(h)));
    socket.on('chatMessage', m => dispatch(pushMessage(m)));
    return ()=> { socket.off('chatHistory'); socket.off('chatMessage'); };
  }, [dispatch]);

  useEffect(()=>{
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages]);

  const send = ()=>{
    if (!text.trim()) return;
    socket.emit('chatMessage', { from: user.name || 'Anon', role: role || user.role || 'student', text });
    setText('');
  };

  return (
    <div className="chat">
      <div className="chatLog" ref={logRef}>
        {messages.map(m => (
          <div key={m.id} className="chatItem">
            <div className="chatFrom">{m.from} — {m.role} • {new Date(m.ts).toLocaleTimeString()}</div>
            <div>{m.text}</div>
          </div>
        ))}
      </div>
      <div className="chatInput">
        <input type="text" placeholder="Type message…" value={text} onChange={e=>setText(e.target.value)} />
        <button className="btn" onClick={send}>Send</button>
      </div>
    </div>
  );
}
