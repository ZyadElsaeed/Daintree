import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import authRoutes from './routes/auth.routes';
import usersRoutes from './routes/users.routes';
import suppliersRoutes from './routes/suppliers.routes';
import productsRoutes from './routes/products.routes';
import ordersRoutes from './routes/orders.routes';
import jobsRoutes from './routes/jobs.routes';
import workersRoutes from './routes/workers.routes';
import analyticsRoutes from './routes/analytics.routes';
import { errorHandler } from './middleware/error.middleware';

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/suppliers', suppliersRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/workers', workersRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use(errorHandler);

export default app;
