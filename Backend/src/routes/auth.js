import { User } from '../models/index.js';
import { generateTokens, verifyRefreshToken } from '../utils/jwt.js';
import { authenticate } from '../middleware/auth.js';

export default async function authRoutes(fastify) {
  // POST /auth/login
  fastify.post('/login', {
    schema: {
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { email, password } = request.body;

      const user = await User.findOne({ email, active: true });
      if (!user || !(await user.comparePassword(password))) {
        return reply.status(401).send({ 
          error: 'Invalid credentials' 
        });
      }

      const tokens = generateTokens(user._id);
      
      return {
        ...tokens,
        user: user.toJSON()
      };
    } catch (error) {
      return reply.status(500).send({ 
        error: 'Login failed' 
      });
    }
  });

  // POST /auth/refresh
  fastify.post('/refresh', {
    schema: {
      body: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: { type: 'string' }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { refreshToken } = request.body;
      
      const decoded = verifyRefreshToken(refreshToken);
      const user = await User.findById(decoded.userId);
      
      if (!user || !user.active) {
        return reply.status(401).send({ 
          error: 'Invalid refresh token' 
        });
      }

      const tokens = generateTokens(user._id);
      return tokens;
    } catch (error) {
      return reply.status(401).send({ 
        error: 'Invalid refresh token' 
      });
    }
  });

  // POST /auth/logout
  fastify.post('/logout', {
    preHandler: [authenticate]
  }, async (request, reply) => {
    // In a real app, you might want to blacklist the token
    return reply.status(204).send();
  });

  // GET /auth/me
  fastify.get('/me', {
    preHandler: [authenticate]
  }, async (request, reply) => {
    return request.user;
  });
}