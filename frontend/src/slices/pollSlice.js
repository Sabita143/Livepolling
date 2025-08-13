import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  current: null,
  results: null,
  history: [],
  students: []
};

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    setCurrent: (s,a)=>{ s.current = a.payload; },
    setResults: (s,a)=>{ s.results = a.payload; },
    setHistory: (s,a)=>{ s.history = a.payload; },
    setStudents: (s,a)=>{ s.students = a.payload; }
  }
});

export const { setCurrent, setResults, setHistory, setStudents } = pollSlice.actions;
export default pollSlice.reducer;
