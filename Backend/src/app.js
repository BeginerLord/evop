import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

import connectDB from './config/database.js';
import { swaggerOptions, swaggerUiOptions } from './config/swagger.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import processRoutes from './routes/processes.js';
import findingRoutes from './routes/findings.js';
import evidenceRoutes from './routes/evidence.js';
import planRoutes from './routes/plans.js';
import commentRoutes from './routes/comments.js';
import reportRoutes from './routes/reports.js';
import notificationRoutes from './routes/notifications.js';

dotenv.config();

const fastify = Fastify({
  logger: process.env.NODE_ENV === 'development'
});

// Create HTTP server for Socket.io
const server = createServer(fastify.server);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:4200",
    methods: ["GET", "POST"]
  }
});

// Register plugins
await fastify.register(cors, {
  origin: process.env.CORS_ORIGIN || "http://localhost:4200"
});

await fastify.register(jwt, {
  secret: process.env.JWT_SECRET
});

await fastify.register(multipart, {
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB
  }
});

await fastify.register(swagger, swaggerOptions);
await fastify.register(swaggerUi, swaggerUiOptions);

// Make io available in request context
fastify.decorate('io', io);

// Register routes
await fastify.register(authRoutes, { prefix: '/api/v1/auth' });
await fastify.register(userRoutes, { prefix: '/api/v1/users' });
await fastify.register(processRoutes, { prefix: '/api/v1/processes' });
await fastify.register(findingRoutes, { prefix: '/api/v1/findings' });
await fastify.register(evidenceRoutes, { prefix: '/api/v1/evidence' });
await fastify.register(planRoutes, { prefix: '/api/v1/plans' });
await fastify.register(commentRoutes, { prefix: '/api/v1/comments' });
await fastify.register(reportRoutes, { prefix: '/api/v1/reports' });
await fastify.register(notificationRoutes, { prefix: '/api/v1/notifications' });

// Health check endpoint
fastify.get('/health', async (request, reply) => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-plan', (planId) => {
    socket.join(`plan-${planId}`);
  });

  socket.on('leave-plan', (planId) => {
    socket.leave(`plan-${planId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const start = async () => {
  try {
    await connectDB();
    
    const port = process.env.PORT || 3000;
    await fastify.listen({ port, host: '0.0.0.0' });
    
    console.log(`🚀 Server running on http://localhost:${port}`);
    console.log(`📚 API Documentation: http://localhost:${port}/docs`);
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
};

start();