import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  role: null,
  name: localStorage.getItem('studentName') || '',
  studentId: localStorage.getItem('studentId') || ''
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setRole: (s,a)=>{ s.role = a.payload; },
    setStudent: (s,a)=>{
      s.name = a.payload.name;
      s.studentId = a.payload.studentId;
      localStorage.setItem('studentName', s.name);
      localStorage.setItem('studentId', s.studentId);
    }
  }
});

export const { setRole, setStudent } = userSlice.actions;
export default userSlice.reducer;
