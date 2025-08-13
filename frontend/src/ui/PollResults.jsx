import React from 'react';
import { useSelector } from 'react-redux';

export default function PollResults() {
  const res = useSelector(s=>s.poll.results);
  if (!res || !res.options) return <p style={{color:'#9ca3af'}}>No results yet</p>;
  const total = Math.max(1, res.total || 1);
  return (
    <div>
      {res.options.map((opt, i)=> {
        const count = res.counts?.[i] || 0;
        const pct = Math.round((count/total)*100);
        return (
          <div key={i} style={{marginBottom:10}}>
            <div style={{display:'flex', justifyContent:'space-between', marginBottom:4}}>
              <span>{opt}</span>
              <span style={{color:'#9ca3af'}}>{count} • {pct}%</span>
            </div>
            <div className="resultBar">
              <div className="resultFill" style={{width: pct+'%'}}></div>
            </div>
          </div>
        );
      })}
      <div className="pill" style={{marginTop:8, display:'inline-block'}}>Total answers: {res.total}</div>
    </div>
  );
}
