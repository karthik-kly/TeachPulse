import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import env from './config/env.js';
import apiRoutes from './routes/index.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

// Security headers. Hide the framework fingerprint.
app.use(helmet());
app.disable('x-powered-by');

// Off by default: trusting X-Forwarded-For without a proxy lets clients spoof their IP.
if (env.trustProxy) app.set('trust proxy', env.trustProxy);

// CORS: only origins listed in CORS_ORIGINS are allowed.
app.use(
  cors({
    origin: env.corsOrigins.length ? env.corsOrigins : false,
    credentials: true,
  })
);

// Request logging. Terse in production, detailed in development.
app.use(morgan(env.isProduction ? 'combined' : 'dev'));

app.use(express.json({ limit: env.jsonBodyLimit }));
app.use(express.urlencoded({ extended: false, limit: env.jsonBodyLimit }));

// Health check lives at the root for load balancers, and under /api for consistency.
app.use('/api/v1', apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
