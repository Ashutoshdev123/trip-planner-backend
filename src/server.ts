import Fastify from 'fastify';  
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import mongoose from 'mongoose';
import { tripsRoutes } from './routes/trips.js';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';

const fastify = Fastify({ logger: true });

await fastify.register(cors, {
  origin: process.env.CORS_ORIGIN?.split(',') ?? true,
  credentials: true
});

await fastify.register(sensible);

await fastify.register(swagger, {
  openapi: {
    info: { title: 'Trip Planner API', version: '1.0.0' }
  }
});
await fastify.register(swaggerUi, { routePrefix: '/docs' });

fastify.register(tripsRoutes, { prefix: '/api/trips' });

const PORT = Number(process.env.PORT || 4000);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/trip_planner';

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    fastify.log.info('MongoDB connected');

    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    fastify.log.info(`Server listening on http://localhost:${PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();
