const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET','POST'] }
});

let currentPoll = null;      // { id, question, options, timeLimitSeconds, createdAt, expiresAt }
let responses = {};          // studentId -> answerIndex
let students = {};           // socketId -> { name, studentId }
let pollHistory = [];        // array of {..poll, finalResults}
let chatHistory = [];        // last 100 messages

function now() { return Date.now(); }

function sanitizePollForStudents(poll) {
  if (!poll) return null;
  return {
    id: poll.id,
    question: poll.question,
    options: poll.options,
    timeLimitSeconds: poll.timeLimitSeconds,
    createdAt: poll.createdAt,
    expiresAt: poll.expiresAt
  };
}

function computeResults() {
  const counts = Array((currentPoll?.options?.length) || 0).fill(0);
  Object.values(responses).forEach(idx => {
    if (typeof idx === 'number' && idx >= 0 && idx < counts.length) counts[idx]++;
  });
  return {
    pollId: currentPoll?.id || null,
    question: currentPoll?.question || null,
    options: currentPoll?.options || [],
    counts,
    total: Object.keys(responses).length
  };
}

function finalizePoll(pollId, reason='timeout') {
  if (!currentPoll || currentPoll.id !== pollId) return;
  const final = computeResults();
  pollHistory.push({ ...currentPoll, finalResults: final, closedAt: now(), reason });
  io.emit('finalResults', final);
  currentPoll = null;
  responses = {};
}

io.on('connection', (socket) => {
  // Register role
  socket.on('register', (payload) => {
    socket.data.role = payload.role;
    if (payload.role === 'student') {
      const name = (payload.name || 'Anonymous').toString().slice(0, 40);
      const studentId = (payload.studentId || socket.id).toString().slice(0, 60);
      students[socket.id] = { name, studentId };
      socket.emit('chatHistory', chatHistory);
      if (currentPoll) socket.emit('newPoll', sanitizePollForStudents(currentPoll));
      io.emit('studentList', Object.values(students));
    }
    if (payload.role === 'teacher') {
      socket.emit('currentPoll', currentPoll);
      socket.emit('pollHistory', pollHistory);
      socket.emit('studentList', Object.values(students));
      socket.emit('chatHistory', chatHistory);
    }
  });

  // Poll creation
  socket.on('createPoll', (pollData) => {
    if (socket.data.role !== 'teacher') return;
    if (!pollData || !pollData.question || !Array.isArray(pollData.options)) return;
    const options = pollData.options.map(o => String(o).trim()).filter(Boolean);
    if (!pollData.question.trim() || options.length < 2) return;
    const timeLimit = Number(pollData.timeLimitSeconds || 60);
    const id = String(now());
    currentPoll = {
      id,
      question: pollData.question.trim(),
      options,
      timeLimitSeconds: timeLimit,
      createdAt: now(),
      expiresAt: now() + timeLimit * 1000
    };
    responses = {};
    io.emit('newPoll', sanitizePollForStudents(currentPoll));
    setTimeout(() => finalizePoll(id, 'timeout'), timeLimit * 1000 + 10);
  });

  // Answer submission
  socket.on('submitAnswer', ({ studentId, answerIndex }) => {
    if (!currentPoll) return;
    if (typeof answerIndex !== 'number') return;
    responses[String(studentId)] = answerIndex;
    io.emit('updateResults', computeResults());

    // Early finalize if all answered
    const totalStudents = Object.values(students).length;
    const uniqueResponders = Object.keys(responses).length;
    if (totalStudents > 0 && uniqueResponders >= totalStudents) {
      finalizePoll(currentPoll.id, 'all-answered');
    }
  });

  // Kick student
  socket.on('removeStudent', ({ studentId }) => {
    if (socket.data.role !== 'teacher') return;
    for (const sId of Object.keys(students)) {
      if (students[sId].studentId === String(studentId)) {
        io.to(sId).emit('kicked');
        io.sockets.sockets.get(sId)?.disconnect(true);
        delete students[sId];
      }
    }
    io.emit('studentList', Object.values(students));
  });

  // Chat
  socket.on('chatMessage', ({ from, role, text }) => {
    const msg = {
      id: String(now()) + Math.random().toString(36).slice(2),
      ts: now(),
      from: (from || 'Anonymous').toString().slice(0,40),
      role: (role || 'student').toString().slice(0,16),
      text: (text || '').toString().slice(0, 400)
    };
    if (!msg.text) return;
    chatHistory.push(msg);
    if (chatHistory.length > 100) chatHistory.shift();
    io.emit('chatMessage', msg);
  });

  socket.on('requestResults', () => {
    socket.emit('updateResults', computeResults());
  });

  socket.on('disconnect', () => {
    if (students[socket.id]) {
      delete students[socket.id];
      io.emit('studentList', Object.values(students));
    }
  });
});

// Basic routes
app.get('/', (_req, res) => res.json({ ok: true }));
app.get('/history', (_req, res) => res.json(pollHistory));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log('Server listening on', PORT));
