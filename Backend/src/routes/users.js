import { User } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

export default async function userRoutes(fastify) {
  // POST /users - Create user (signup)
  fastify.post('/', {
    schema: {
      body: {
        type: 'object',
        required: ['name', 'email', 'role', 'password'],
        properties: {
          name: { type: 'string', minLength: 2 },
          email: { type: 'string', format: 'email' },
          role: { 
            type: 'string', 
            enum: ['ADMIN', 'EVALUADOR', 'RESPONSABLE'] 
          },
          password: { type: 'string', minLength: 6 }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { name, email, role, password } = request.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return reply.status(400).send({
          error: 'User with this email already exists'
        });
      }

      // Create new user
      const user = new User({
        name,
        email,
        role,
        password
      });

      await user.save();

      return reply.status(201).send(user.toJSON());
    } catch (error) {
      return reply.status(500).send({
        error: 'Failed to create user'
      });
    }
  });

  // GET /users - List users with filters (Admin only)
  fastify.get('/', {
    preHandler: [authenticate, authorize(['ADMIN'])],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          role: { type: 'string' },
          q: { type: 'string' },
          page: { type: 'integer', default: 1, minimum: 1 },
          limit: { type: 'integer', default: 20, minimum: 1, maximum: 100 }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { role, q, page = 1, limit = 20 } = request.query;
      
      const filter = { active: true };
      
      if (role) {
        filter.role = role;
      }
      
      if (q) {
        filter.$or = [
          { name: { $regex: q, $options: 'i' } },
          { email: { $regex: q, $options: 'i' } }
        ];
      }

      const skip = (page - 1) * limit;
      const users = await User.find(filter)
        .select('-password')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await User.countDocuments(filter);

      return {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      return reply.status(500).send({
        error: 'Failed to fetch users'
      });
    }
  });

  // GET /users/:id - Get user by ID (Admin only)
  fastify.get('/:id', {
    preHandler: [authenticate, authorize(['ADMIN'])],
    schema: {
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params;
      
      const user = await User.findById(id).select('-password');
      if (!user) {
        return reply.status(404).send({
          error: 'User not found'
        });
      }

      return user;
    } catch (error) {
      return reply.status(500).send({
        error: 'Failed to fetch user'
      });
    }
  });

  // PATCH /users/:id - Update user (Admin only)
  fastify.patch('/:id', {
    preHandler: [authenticate, authorize(['ADMIN'])],
    schema: {
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' }
        }
      },
      body: {
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 2 },
          email: { type: 'string', format: 'email' },
          active: { type: 'boolean' }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params;
      const updates = request.body;

      if (updates.email) {
        const existingUser = await User.findOne({ 
          email: updates.email, 
          _id: { $ne: id } 
        });
        if (existingUser) {
          return reply.status(400).send({
            error: 'Email already in use'
          });
        }
      }

      const user = await User.findByIdAndUpdate(
        id,
        updates,
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        return reply.status(404).send({
          error: 'User not found'
        });
      }

      return user;
    } catch (error) {
      return reply.status(500).send({
        error: 'Failed to update user'
      });
    }
  });

  // DELETE /users/:id - Delete/deactivate user (Admin only)
  fastify.delete('/:id', {
    preHandler: [authenticate, authorize(['ADMIN'])],
    schema: {
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params;

      // Deactivate instead of delete to maintain referential integrity
      const user = await User.findByIdAndUpdate(
        id,
        { active: false },
        { new: true }
      );

      if (!user) {
        return reply.status(404).send({
          error: 'User not found'
        });
      }

      return reply.status(204).send();
    } catch (error) {
      return reply.status(500).send({
        error: 'Failed to delete user'
      });
    }
  });

  // PATCH /users/:id/roles - Change user role (Admin only)
  fastify.patch('/:id/roles', {
    preHandler: [authenticate, authorize(['ADMIN'])],
    schema: {
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' }
        }
      },
      body: {
        type: 'object',
        required: ['role'],
        properties: {
          role: { 
            type: 'string', 
            enum: ['ADMIN', 'EVALUADOR', 'RESPONSABLE'] 
          }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params;
      const { role } = request.body;

      const user = await User.findByIdAndUpdate(
        id,
        { role },
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        return reply.status(404).send({
          error: 'User not found'
        });
      }

      return user;
    } catch (error) {
      return reply.status(500).send({
        error: 'Failed to update user role'
      });
    }
  });
}