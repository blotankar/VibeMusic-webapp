import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket';
import { Music, Users, Smile, Plus, LogIn } from "lucide-react";
import './Home.css';

const Home = () => {
  const [roomCode, setRoomCode] = useState('');
  const navigate = useNavigate();
  const [username, setUsername] = useState('');

  const [showNamePopup, setShowNamePopup] = useState(false);
  useEffect(() => {
    localStorage.removeItem("username");
    setUsername("");
    setShowNamePopup(true);
  }, []);

const handleContinue = () => {
  if (!username.trim()) {
    alert("Please enter your name.");
    return;
  }

  localStorage.setItem("username", username.trim());
  setShowNamePopup(false);
};

  useEffect(() => {
    const handleRoomCreated = (data) => {
      console.log('Room created successfully:', data);
      console.log('Navigating to /create/:roomId with:', data.roomId);
      navigate(`/create/${data.roomId}`);
    };

    const handleRoomJoined = (data) => {
      console.log('Joined room successfully:', data);
      console.log('Navigating to /join/:roomId with:', data.roomId);
      navigate(`/join/${data.roomId}`);
    };

    const handleCreateError = (message) => {
      console.error('Create error:', message);
      alert(message);
    };

    const handleJoinError = (message) => {
      console.error('Join error:', message);
      alert(message);
    };

    socket.on('room_created', handleRoomCreated);
    socket.on('room_joined', handleRoomJoined);
    socket.on('create_error', handleCreateError);
    socket.on('join_error', handleJoinError);

    return () => {
      socket.off('room_created', handleRoomCreated);
      socket.off('room_joined', handleRoomJoined);
      socket.off('create_error', handleCreateError);
      socket.off('join_error', handleJoinError);
    };
  }, [navigate]);

 const createRoom = () => {
  if (!localStorage.getItem("username")) {
    setShowNamePopup(true);
    return;
  }

  const newRoomCode = Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase();

  socket.emit("create_room", {
    roomId: newRoomCode,
    username: localStorage.getItem("username"),
  });
};

const joinRoom = () => {
  if (!localStorage.getItem("username")) {
    setShowNamePopup(true);
    return;
  }

  if (!roomCode.trim()) {
    alert("Please enter a room code.");
    return;
  }

  socket.emit("join_room", {
    roomId: roomCode.toUpperCase(),
    username: localStorage.getItem("username"),
  });
};


  return (
    <div className="home-container">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <div className="logo-icon">
            <Music size={20} />
          </div>
          <h1>Vibe Together</h1>
        </div>
        <button className="header-btn">
          <Users size={18} /> Listen with friends
        </button>
      </header>

      {/* Hero Section */}
      <main className="hero">
        <div className="hero-icon">
          <Music size={40} />
        </div>
        <h2>Vibe Together</h2>
        <p>
          Listen to music with friends in real-time. Create rooms, share playlists, and experience music together.
        </p>

        {/* Features row */}
        <div className="features-row">
          <div><Users size={16}/> Real-time sync</div>
          <div><Music size={16}/> Shared playlists</div>
          <div><Smile size={16}/> Live reactions</div>
        </div>
      </main>

{showNamePopup && (
  <div className="name-modal">
    <div className="name-box">
      <h2>WELCOME!! 👋</h2>

      <p>Please enter your name to continue.</p>

      <input
        type="text"
        placeholder="Your name"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleContinue();
        }}
      />

      <button
        className="continue-btn"
        onClick={handleContinue}
      >
        Continue
      </button>
    </div>
  </div>
)}

      {/* Room Section */}
      <section className="room-section">
        {/* Create Room */}
        <div className="card">
          <div className="card-icon pink">
            <Plus size={24} />
          </div>
          <h3>Create Room</h3>
          <p>Start a new listening session and invite friends</p>
          <button onClick={createRoom} className="btn pink1">Create New Room</button>
        </div>

        {/* Join Room */}
        <div className="card">
          <div className="card-icon blue">
            <LogIn size={24} />
          </div>
          <h3>Join Room</h3>
          <p>Enter a room code to join your friends</p>
          <input
            type="text"
            placeholder="Enter room code..."
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
          />
          <button onClick={joinRoom} className="btn blue1">Join Room</button>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-grid">
        <div className="feature">
          <Music size={28} className="orange" />
          <h4>Synchronized Playback</h4>
          <p>Everyone hears the same beat at the same time</p>
        </div>

        <div className="feature">
          <Users size={28} className="pink" />
          <h4>Live Chat</h4>
          <p>Share reactions and chat while listening together</p>
        </div>

        <div className="feature">
          <Smile size={28} className="blue" />
          <h4>Emoji Reactions</h4>
          <p>Express yourself with real-time emoji reactions</p>
        </div>
      </section>
    </div>
  );
};

export default Home;

