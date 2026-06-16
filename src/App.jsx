// client/src/App.jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import Room from './components/Room';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create/:roomCode" element={<Room />} />
        <Route path="/join/:roomCode" element={<Room />} />      </Routes>
    </Router>
  );
}

export default App;