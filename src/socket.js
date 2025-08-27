// Example: frontend/src/socket.js
import { io } from 'socket.io-client';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL; // This should now correctly be 'http://localhost:5000'

const socket = io(BACKEND_URL, {
  // Ensure this origin matches your frontend's actual running URL (http://localhost:3000)
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT'],
    credentials: true
  },
  // If you have auth in your Socket.IO connection, ensure it's here
  // auth: {
  //   token: localStorage.getItem('userToken')
  // }
});

export default socket;