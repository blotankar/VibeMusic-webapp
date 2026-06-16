import { useEffect, useState } from "react";
import ReactPlayer from "react-player";
import { socket } from "../socket";
import { useParams } from "react-router-dom";

const JoinRoom = () => {
  const { roomId } = useParams();
  const [videoId, setVideoId] = useState(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    socket.emit("join_room", { roomId });

    socket.on("song_update", (data) => {
      setVideoId(data.videoId);
      setPlaying(data.isPlaying);
    });

    return () => socket.off("song_update");
  }, [roomId]);

  return (
    <div style={{ padding: 20 }}>
      <h2>Room Code: {roomId}</h2>

      {videoId ? (
        <ReactPlayer
          url={`https://www.youtube.com/watch?v=${videoId}`}
          playing={playing}
          controls={false}
        />
      ) : (
        <p>Waiting for host to play music...</p>
      )}
    </div>
  );
};

export default JoinRoom;
