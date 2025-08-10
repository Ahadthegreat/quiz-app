import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import StablePriorityQueue from "stablepriorityqueue";


const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Store room leaderboards
const roomLeaderboards = new Map();
const roomTimers = new Map();

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
  }
});

// RoomId,p_id,p_score,

io.on("connection", (socket) => {
  //   socket.on("message", (data) => {
  //     console.log(data);
  //   });
  console.log(socket.id);

  socket.on('joinRoom', (roomCode) => {
    socket.join(roomCode);
    console.log(`Socket ${socket.id} joined room ${roomCode}`);
  });
  
  socket.on("start", ({ time, roomCode }) => {
    if (!roomCode || roomTimers.has(roomCode)) {
      return;
    }

    if (Date.now() > time) return;

    const timeoutId = setTimeout(() => {
      const startTime = Date.now();
      
      const intervalId = setInterval(() => {
        const elapsed = Date.now() - startTime;
        io.to(roomCode).emit("time", elapsed);

        if (elapsed >= 20 * 1000) {
          clearInterval(intervalId);
          io.to(roomCode).emit("end", "Timer finished");
          roomTimers.delete(roomCode);
        }
      }, 1000);
      
      roomTimers.set(roomCode, { intervalId, timeoutId: null });
    }, time - Date.now());

    roomTimers.set(roomCode, { intervalId: null, timeoutId });
  });
});


app.post("/create-quiz", async (req, res) => {
    const data = req.body;
    console.log("Quiz created:", data);
    
    // Generate a unique room code
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    // Initialize leaderboard for this room with a custom comparator for points
    const leaderboard = new StablePriorityQueue((a, b) => b.points - a.points);
    roomLeaderboards.set(roomCode, leaderboard);
    
    res.json({
        roomCode,
        message: "Quiz created successfully"
    });
});

// Submit score endpoint
app.post("/submit-score", async (req, res) => {
    const { correctCount, timeTaken, points, roomCode } = req.body;
    
    if (!roomLeaderboards.has(roomCode)) {
        return res.status(404).json({ error: "Room not found" });
    }
    
    const leaderboard = roomLeaderboards.get(roomCode);
    const entry = {
        points,
        player: {
            id: Math.random().toString(36).substring(2, 15),
            correctCount,
            timeTaken,
            timestamp: Date.now()
        }
    };
    leaderboard.add(entry);
    
    // Get updated leaderboard
    const topScores = [];
    const tempQueue = new StablePriorityQueue((a, b) => b.points - a.points);
    while (!leaderboard.isEmpty() && topScores.length < 10) {
        const entry = leaderboard.poll();
        topScores.push(entry);
        tempQueue.add(entry);
    }
    // Restore the queue
    while (!tempQueue.isEmpty()) {
        leaderboard.add(tempQueue.poll());
    }
    
    // Emit updated leaderboard to all users in the room
    io.to(roomCode).emit("leaderboardUpdate", topScores);
    
    
    res.json({
        message: "Score submitted successfully",
        leaderboard: topScores
    });
});

// Get leaderboard endpoint
app.get("/leaderboard/:roomCode", (req, res) => {
    const { roomCode } = req.params;
    
    if (!roomLeaderboards.has(roomCode)) {
        return res.status(404).json({ error: "Room not found" });
    }
    
    const leaderboard = roomLeaderboards.get(roomCode);
    const topScores = [];
    const tempQueue = new StablePriorityQueue((a, b) => b.points - a.points);
    while (!leaderboard.isEmpty() && topScores.length < 10) {
        const entry = leaderboard.poll();
        topScores.push(entry);
        tempQueue.add(entry);
    }
    // Restore the queue
    while (!tempQueue.isEmpty()) {
        leaderboard.add(tempQueue.poll());
    }
    
    res.json({
        roomCode,
        leaderboard: topScores
    });
});

httpServer.listen(3000, () => {
  console.log(`http://localhost:3000`);
  
});