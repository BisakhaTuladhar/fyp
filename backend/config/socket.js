import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // You can restrict this to your frontend URL in production
      methods: ['GET', 'POST']
    }
  });

  // Authentication Middleware
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.token;
      
      if (!token) {
        return next(new Error('Authentication Error: Token missing'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded; // Attach user payload ({ id: ... }) to socket
      next();
    } catch (error) {
      return next(new Error('Authentication Error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket Connected: User ${socket.user.id} -> ${socket.id}`);

    // User joins their own room (identifiable by their ID)
    socket.join(socket.user.id);

    // Event: typing indicator
    socket.on('typing', (data) => {
      // payload: { recipientId: ... }
      if (data.recipientId) {
        socket.to(data.recipientId).emit('typing', { senderId: socket.user.id });
      }
    });

    // Event: stop typing indicator
    socket.on('stop_typing', (data) => {
      if (data.recipientId) {
        socket.to(data.recipientId).emit('stop_typing', { senderId: socket.user.id });
      }
    });

    // Event: marking messages as read
    socket.on('read_messages', (data) => {
      // data payload: { senderId: ... } 
      // The person who wrote the message will be notified
      if (data.senderId) {
        socket.to(data.senderId).emit('messages_read_by_recipient', { readerId: socket.user.id });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket Disconnected: User ${socket.user.id}`);
    });
  });

  return io;
};

// Expose the io instance to use inside controllers (e.g., messageController)
export const getIo = () => {
  if (!io) {
    throw new Error('Socket.io is not initialized!');
  }
  return io;
};
