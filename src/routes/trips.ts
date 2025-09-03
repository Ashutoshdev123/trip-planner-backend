import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import mongoose, { Schema, model } from 'mongoose';
import { z } from 'zod';

const tripPlanSchema = new Schema({
  title: { type: String, required: true },
  destination: { type: String, required: true },
  days: { type: Number, required: true, min: 1 },
  budget: { type: Number, required: true, min: 0 },
  createdAt: { type: Date, default: () => new Date() }
});

export interface TripPlan {
  title: string;
  destination: string;
  days: number;
  budget: number;
  createdAt: Date;
}

const Trip = model('Trip', tripPlanSchema);

const tripBody = z.object({
  title: z.string().min(1),
  destination: z.string().min(1),
  days: z.number().int().positive(),
  budget: z.number().nonnegative()
});

const tripQuery = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  destination: z.string().optional(),
  minBudget: z.coerce.number().nonnegative().optional(),
  maxBudget: z.coerce.number().nonnegative().optional()
});

export async function tripsRoutes(fastify: FastifyInstance, _opts: FastifyPluginOptions) {
  // POST /api/trips
  fastify.post<{ Body: z.infer<typeof tripBody> }>('/', async (request, reply) => {
    const parsed = tripBody.safeParse(request.body);
    if (!parsed.success) return reply.badRequest(parsed.error.flatten().fieldErrors as any);

    const trip = new Trip(parsed.data);
    const saved = await trip.save();
    reply.code(201).send(saved);
  });

  // GET /api/trips (with pagination and filters)
  fastify.get<{ Querystring: z.infer<typeof tripQuery> }>('/', async (request, reply) => {
    const parsed = tripQuery.safeParse(request.query);
    if (!parsed.success) return reply.badRequest(parsed.error.flatten().fieldErrors as any);

    const { page = 1, limit = 10, destination, minBudget, maxBudget } = parsed.data;
    const filter: any = {};
    if (destination) filter.destination = { $regex: destination, $options: 'i' };
    if (minBudget != null || maxBudget != null) {
      filter.budget = {};
      if (minBudget != null) filter.budget.$gte = minBudget;
      if (maxBudget != null) filter.budget.$lte = maxBudget;
    }

    const total = await Trip.countDocuments(filter);
    const trips = await Trip.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    reply.send({ data: trips, page, limit, total, totalPages: Math.ceil(total / limit) });
  });

  // PUT /api/trips/:id
  fastify.put<{ Params: { id: string }, Body: z.infer<typeof tripBody> }>('/:id', async (request, reply) => {
    const id = request.params.id;
    if (!mongoose.isValidObjectId(id)) return reply.badRequest('Invalid ID');

    const parsed = tripBody.safeParse(request.body);
    if (!parsed.success) return reply.badRequest(parsed.error.flatten().fieldErrors as any);

    const updated = await Trip.findByIdAndUpdate(id, parsed.data, { new: true });
    if (!updated) return reply.notFound('Trip not found');
    reply.send(updated);
  });
}
