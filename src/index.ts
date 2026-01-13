import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import 'dotenv/config';
import authRoutes from './routes/authRoutes';
import gigsRoutes from './routes/gigsRoutes';
import bidsRoutes from './routes/bidsRoutes';
import cookieParser from 'cookie-parser';
import { requireAuth } from './middleware/authMiddleware';
import morgan from 'morgan';
import http from 'http';
import { Server } from 'socket.io';

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI!;

const app = express();
app.set('trust proxy', true);

app.use(
  cors({
    origin: process.env.FRONTEND_URL!,
    credentials: true
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(morgan('tiny'));

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB error:', err);
});

app.get('/health', (_req, res) => {
  res.status(200).json({
    message: 'OK'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/gigs', gigsRoutes);
app.use('/api/bids', bidsRoutes);

app.get('/test-protected', requireAuth, (_req, res) => {
  res.json({ message: 'This is a protected route' });
});

const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL!,
    credentials: true
  }
});

const onlineUsers = new Map<string, string>();

io.on('connection', (socket) => {
  socket.on('register', (userId: string) => {
    onlineUsers.set(userId, socket.id);
  });

  socket.on('disconnect', () => {
    for (const [userId, id] of onlineUsers.entries()) {
      if (id === socket.id) {
        onlineUsers.delete(userId);
      }
    }
  });
});

export { onlineUsers };

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
});
