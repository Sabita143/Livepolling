import { createSlice } from '@reduxjs/toolkit';

const initialState = { messages: [] };

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setHistory: (s,a)=>{ s.messages = a.payload; },
    pushMessage: (s,a)=>{ s.messages.push(a.payload); }
  }
});

export const { setHistory, pushMessage } = chatSlice.actions;
export default chatSlice.reducer;
