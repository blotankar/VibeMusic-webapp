import { useEffect, useState } from "react";
import ReactPlayer from "react-player";
import { socket } from "../socket";
import { useParams } from "react-router-dom";

const CreateRoom = () => {
  const { roomId } = useParams();
  const [query, setQuery] = useState("");
  const [videoId, setVideoId] = useState(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    socket.emit("create_room", { roomId });

    socket.on("song_update", (data) => {
      setVideoId(data.videoId);
      setPlaying(data.isPlaying);
    });

    return () => socket.off("song_update");
  }, [roomId]);

  const searchAndPlay = async () => {
    if (!query.trim()) return;

    const res = await fetch(
      `http://localhost:3001/search?q=${encodeURIComponent(query)}`
    );

    const data = await res.json();
    const first = data[0];
    if (!first) return;

    socket.emit("play_song", {
      roomId,
      videoId: first.videoId,
    });
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Room Code: {roomId} (HOST)</h2>

      <input
        placeholder="Search song"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && searchAndPlay()}
      />

      <button onClick={searchAndPlay}>Play</button>

      {videoId && (
        <ReactPlayer
          url={`https://www.youtube.com/watch?v=${videoId}`}
          playing={playing}
          controls
        />
      )}
    </div>
  );
};

export default CreateRoom;
