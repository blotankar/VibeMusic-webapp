// client/src/components/Room.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "react-router-dom";
import { socket } from "../socket";
import "./Room.css";
import ReactPlayer from "react-player";
import { Copy } from "lucide-react";

const Room = () => {
  const { roomCode } = useParams();
  const [roomData, setRoomData] = useState(null);
  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);

    alert("Room code copied!");
};
  const [currentVideo, setCurrentVideo] = useState({
    videoId: null,
    isPlaying: false,
  });
  const [messages, setMessages] = useState([]);
  const [recommendedSongs, setRecommendedSongs] = useState([]);

  const [chatInput, setChatInput] = useState("");

  useEffect(() => {
  console.log(messages);
}, [messages]);

  // ✅ new states for search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const playerRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
      socket.emit("join_room", {
        roomId: roomCode,
        username: localStorage.getItem("username") || "Guest",
      });

      socket.emit("get_room_data", { roomId: roomCode });

    socket.on("room_data", (data) => {
      setRoomData(data);
      // If there's a current song in room data, update video state
      if (data.currentSong) {
        setCurrentVideo({
          videoId: data.currentSong.videoId,
          isPlaying: data.isPlaying,
        });
      }
    });
    
    socket.on("song_update", (data) => {
      console.log("=== SONG UPDATE RECEIVED ===");
      console.log("Full data:", data);
      console.log("Current song:", data.currentSong);
      console.log("Is playing:", data.isPlaying);
      setRoomData(data);
      if (data.currentSong) {
        console.log("Setting video state to:", {
          videoId: data.currentSong.videoId,
          isPlaying: data.isPlaying,
        });
        // ✅ Update the single video state object for all users
        setCurrentVideo({
          videoId: data.currentSong.videoId,
          isPlaying: data.isPlaying,
        });
      }
    });
    socket.on("user_joined", (data) => setRoomData(data.roomData));
    socket.on("user_left", (data) => setRoomData(data.roomData));
    socket.on("host_disconnected", (message) => {
      alert(message);
      window.location.href = "/";
    });

socket.on("chat_history", (history) => {
  console.log("History", history);
  setMessages(history);
});

socket.on("chat_message", (msg) => {
  console.log("New Message:", msg);
  setMessages((prev) => [...prev, msg]);
});

    return () => {
      socket.off("room_data");
      socket.off("song_update");
      socket.off("user_joined");
      socket.off("user_left");
      socket.off("host_disconnected");
      socket.off("chat_message");
      socket.off("chat_history");
    };
  }, [roomCode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ✅ Log video state changes for debugging
  useEffect(() => {
    console.log("Current video state:", currentVideo);
  }, [currentVideo]);

  // ------------------------------
  // Fetch recommended songs
  // ------------------------------
  const fetchRecommendations = useCallback(async (title, currentVideoId) => {
    try {
      let artist = title;

      if (title.includes(" - ")) {
        artist = title.split(" - ")[1];
      } else if (title.includes("|")) {
        artist = title.split("|")[0];
      }

      const res = await fetch(
        `http://localhost:3001/search?q=${encodeURIComponent(
          artist + " songs"
        )}`
      );

      if (!res.ok) return;

      let data = await res.json();

      // Remove the currently playing song
      data = data.filter((song) => song.videoId !== currentVideoId);

      // Show first 8 recommendations
      setRecommendedSongs(data.slice(0, 8));
    } catch (err) {
      console.log(err);
    }
  }, []);

  useEffect(() => {
    if (roomData?.currentSong?.title) {
      fetchRecommendations(roomData.currentSong.title, roomData.currentSong.videoId);
    }
    }, [roomData?.currentSong, fetchRecommendations]);

// ------------------------------
const handleSearch = async (query = searchQuery) => {
  if (!query.trim()) {
    alert("Please enter a song name");
    return;
  }

  try {
    const res = await fetch(
      `http://localhost:3001/search?q=${encodeURIComponent(query)}`
    );

    if (!res.ok) {
      throw new Error("Search failed");
    }

    const data = await res.json();

    console.log(data);

    setSearchResults(data);

  } catch (err) {
    console.error(err);
    alert("Search failed.");
  }
};


  // ✅ play selected song
  const handlePlay = (song) => {
    console.log("=== HANDLE PLAY CALLED ===");
    console.log("Song data:", song);
    console.log("Current socket.id:", socket.id);
    console.log("Room host:", roomData.host);

    

    const playData = {
      roomId: roomCode,
      song: {
        videoId: song.videoId,
        title: song.title,
        thumbnail:
          song.thumbnail ||
          "https://via.placeholder.com/320x180?text=No+image",
      },
    };
    console.log("Emitting play_song with data:", playData);
    socket.emit("play_song", playData);

    setCurrentVideo({
      videoId: song.videoId,
      isPlaying: true,
    });
    setRoomData((prev) =>
      prev
        ? {
            ...prev,
            currentSong: {
              videoId: song.videoId,
              title: song.title,
              thumbnail: song.thumbnail ||
                "https://via.placeholder.com/320x180?text=No+image",
            },
            isPlaying: true,
          }
        : prev
    );

    // Clear search results and search query after playing
    setSearchResults([]);
    setSearchQuery("");
  };

 const sendMessage = () => {
  if (chatInput.trim() === "") return;

  const msg = {
    user: socket.id,
    name: localStorage.getItem("username"),
    text: chatInput,
    roomId: roomCode,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };

  console.log("Sending:", msg);

  socket.emit("chat_message", msg);

  setChatInput("");
};

  if (!roomData) {
    return <div className="room-container">Loading room...</div>;
  }



  return (
    <div className="room-layout">
      <div className="room-left">
        <div className="room-header">
    <h1 className="room-title">
        Room: {roomCode}
    </h1>

    <button
        className="copy-btn"
        onClick={copyRoomCode}
    >
        <Copy size={18}/>
    </button>
</div>
        <p className="room-info">Current Users: {roomData.users.length}</p>
        <p className="room-info">
          Host: {
            (roomData.users.find((u) => typeof u === "object" && u.id === roomData.host)
              || roomData.users.find((u) => typeof u === "string" && u === roomData.host)
              || {}).name
            || (typeof roomData.host === "string" ? roomData.host : "Unknown")
          }
        </p>

        {currentVideo.videoId && (
          <div className="video-wrapper">
 <ReactPlayer
  ref={playerRef}
  src={`https://www.youtube.com/watch?v=${currentVideo.videoId}`}
  playing
  controls
  width="100%"
  height="450px"
/>
          </div>
        )}

        {/* ✅ Search bar + results */}
        <div className="controls">
          <input
            type="text"
            placeholder="Search for a song..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button className="btn pink" onClick={() => handleSearch()}>
            Search
          </button>
        </div>

        {searchResults.length > 0 && (
          <div className="search-results">
            {searchResults.map((song) => (
              <div key={song.videoId} className="search-item">
<img
  src={song.thumbnail}
  alt={song.title}
  width="120"
  height="80"
  onError={(e) => {
    e.target.src = `https://img.youtube.com/vi/${song.videoId}/hqdefault.jpg`;
  }}
/>
                <span>{song.title}</span> <br />
                <button onClick={() => handlePlay(song)}>Play</button>
              </div>
            ))}
          </div>
        )}

        <div className="now-playing">
          <h2>Now Playing:</h2>
          {roomData.currentSong ? (
            <div>
              <img
                src={roomData.currentSong.thumbnail || "https://via.placeholder.com/320x180?text=No+image"}
                alt={roomData.currentSong.title}
                width="120"
              />
              <p>{roomData.currentSong.title}</p>
            </div>
          ) : (
            <p>No song is currently playing.</p>
          )}
        </div>

        <div className="recommendations">
  <h2>Recommended Songs</h2>

  <div className="recommendation-grid">
    {recommendedSongs.map((song) => (
      <div key={song.videoId} className="recommend-card">
        <img
          src={song.thumbnail}
          alt={song.title}
        />

        <p>{song.title}</p>

        <button onClick={() => handlePlay(song)}>
  ▶ Play
</button>
      </div>
    ))}
  </div>
</div>

        <div className="members">
          <h3>Members:</h3>
          <ul>
            {roomData.users.map((user) => {
              const userId = typeof user === "object" ? user.id : user;
              const displayName = typeof user === "object" ? user.name || user.id : user;
              return (
                <li key={userId}>
                  {userId === socket.id ? "You" : displayName}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Live Chat */}
      <div className="chat-panel">
        <h3>Live Chat</h3>
        <div className="chat-messages">
          {messages.map((msg, i) => {
            const senderName = msg.name || msg.user || "Guest";
            return (
              <div
                key={i}
                className={`chat-bubble ${
                  msg.user === socket.id ? "self" : "other"
                }`}
              >
                <strong>{senderName}</strong>
                <p className="chat-text">{msg.text}</p>
                <span className="chat-time">{msg.time}</span>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
        <div className="chat-input">
          <input
            type="text"
            placeholder="Type a message..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button className="btn pink2" onClick={sendMessage}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Room;
