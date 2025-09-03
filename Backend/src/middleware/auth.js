import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export const authenticate = async (request, reply) => {
  try {
    const authHeader = request.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ 
        error: 'Access token required' 
      });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.userId).select('-password');
    if (!user || !user.active) {
      return reply.status(401).send({ 
        error: 'Invalid token or user inactive' 
      });
    }

    request.user = user;
  } catch (error) {
    return reply.status(401).send({ 
      error: 'Invalid token' 
    });
  }
};

export const authorize = (roles = []) => {
  return async (request, reply) => {
    if (!request.user) {
      return reply.status(401).send({ 
        error: 'Authentication required' 
      });
    }

    if (roles.length && !roles.includes(request.user.role)) {
      return reply.status(403).send({ 
        error: 'Insufficient permissions' 
      });
    }
  };
};