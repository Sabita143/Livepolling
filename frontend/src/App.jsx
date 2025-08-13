import React, { useState } from 'react';
import Teacher from './screens/Teacher';
import Student from './screens/Student';

export default function App() {
  const [role, setRole] = useState(null);

  return (
    <div className="container">
      <nav className="nav">
        <div className="brand">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l9 4.9v9.8L12 22l-9-4.9V6.9L12 2zm0 2.2L5 7v10l7 3.8 7-3.8V7l-7-2.8z"/></svg>
          Intervue — Live Poll
          <span className="badge">SDE Intern</span>
        </div>
        <div className="stack">
          <button className="btn secondary" onClick={()=>setRole('teacher')}>Teacher</button>
          <button className="btn" onClick={()=>setRole('student')}>Student</button>
        </div>
      </nav>

      {!role && (
        <div className="card">
          <h2 className="sectionTitle">Choose a role to begin</h2>
          <p style={{color:'#9ca3af'}}>Switch between Teacher and Student to test real-time behaviour. Open two tabs for both personas.</p>
        </div>
      )}

      {role === 'teacher' && <Teacher />}
      {role === 'student' && <Student />}
    </div>
  );
}
