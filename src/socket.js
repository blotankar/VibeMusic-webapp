// client/src/socket.js
import { io } from 'socket.io-client';

// Connect to your backend server
const URL = 'http://localhost:3001';
export const socket = io(URL);