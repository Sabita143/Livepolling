import { io } from 'socket.io-client';
export const socket = io(process.env.REACT_APP_SERVER || 'http://localhost:5000', { autoConnect: true });
