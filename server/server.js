const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const yts = require("yt-search");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// ===========================
// In-memory storage
// ===========================

const rooms = {};
const chatHistory = {};

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  // =====================================
  // CREATE ROOM
  // =====================================

  socket.on("create_room", ({ roomId, username }) => {
    const room = {
      host: socket.id,
      users: [
        {
          id: socket.id,
          name: username,
        },
      ],
      currentSong: null,
      isPlaying: false,
    };

    rooms[roomId] = room;
    chatHistory[roomId] = [];

    socket.join(roomId);

    socket.emit("room_created", {
      roomId,
    });

    socket.emit("room_data", {
      roomId,
      ...room,
    });

    socket.emit("chat_history", []);
  });

  // =====================================
  // JOIN ROOM
  // =====================================

  socket.on("join_room", ({ roomId, username }) => {
    if (!rooms[roomId]) {
      socket.emit("join_error", "Room not found");
      return;
    }

    socket.leaveAll();

    socket.join(roomId);

    const exists = rooms[roomId].users.find(
      (u) => u.id === socket.id
    );

    if (!exists) {
      rooms[roomId].users.push({
        id: socket.id,
        name: username,
      });
    }

    socket.emit("room_joined", {
      roomId,
    });

    socket.emit("room_data", {
      roomId,
      ...rooms[roomId],
    });

    socket.emit(
      "chat_history",
      chatHistory[roomId] || []
    );

    io.in(roomId).emit("user_joined", {
      roomData: rooms[roomId],
    });

    console.log(username, "joined", roomId);
  });

  // =====================================
  // GET ROOM DATA
  // =====================================

  socket.on("get_room_data", ({ roomId }) => {
    if (!rooms[roomId]) return;

    socket.emit("room_data", {
      roomId,
      ...rooms[roomId],
    });

    socket.emit(
      "chat_history",
      chatHistory[roomId] || []
    );
  });

  // =====================================
  // PLAY SONG
  // =====================================

  socket.on("play_song", ({ roomId, song }) => {
    if (!rooms[roomId]) return;

    rooms[roomId].currentSong = song;
    rooms[roomId].isPlaying = true;

    io.in(roomId).emit("song_update", {
      roomId,
      ...rooms[roomId],
    });

    console.log(song.title, "playing in", roomId);
  });

  // =====================================
  // LIVE CHAT
  // =====================================

  socket.on("chat_message", (msg) => {
    const { roomId } = msg;
    const normalizedMsg = {
      ...msg,
      name: msg.name || msg.username || msg.user || socket.id,
      user: msg.user || socket.id,
    };

    if (!chatHistory[roomId]) {
      chatHistory[roomId] = [];
    }

    chatHistory[roomId].push(normalizedMsg);

    io.in(roomId).emit("chat_message", normalizedMsg);

    console.log(normalizedMsg.name + ":", normalizedMsg.text);
  });

  // =====================================
  // DISCONNECT
  // =====================================

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);

    for (const roomId in rooms) {
      const room = rooms[roomId];

      room.users = room.users.filter(
        (u) => u.id !== socket.id
      );

      io.in(roomId).emit("user_left", {
        roomData: room,
      });

      if (room.host === socket.id) {
        io.in(roomId).emit(
          "host_disconnected",
          "Host disconnected. Room closed."
        );

        delete rooms[roomId];
        delete chatHistory[roomId];
      }
    }
  });
});

// =====================================
// SEARCH SONGS
// =====================================

app.get("/search", async (req, res) => {
  try {
    const q = req.query.q;

    if (!q) {
      return res
        .status(400)
        .send("Search query required");
    }

    const result = await yts(q);

    const songs = result.videos
      .slice(0, 10)
      .map((video) => ({
        title: video.title,
        videoId: video.videoId,
        thumbnail: video.thumbnail,
      }));

    res.json(songs);
  } catch (err) {
    console.log(err);
    res.status(500).send(err.message);
  }
});

// =====================================
// RECOMMENDED SONGS
// =====================================

app.get("/recommend", async (req, res) => {
  try {
    const q = req.query.q;

    if (!q) {
      return res.status(400).send("Song required");
    }

    // Search by current song title
    const result = await yts(q);

    // Try to determine the singer/channel
    let artist = "";

    if (result.videos.length > 0) {
      artist = result.videos[0].author.name;
    }

    // Search using only artist name
    const related = await yts(artist);

    const songs = related.videos
      .filter((video) => !video.title.includes(q))
      .slice(0, 8)
      .map((video) => ({
        title: video.title,
        videoId: video.videoId,
        thumbnail: video.thumbnail,
      }));

    res.json(songs);
  } catch (err) {
    console.log(err);
    res.status(500).send(err.message);
  }
});

// =====================================

server.listen(3001, () => {
  console.log("Server running on port 3001");
});