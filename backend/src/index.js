require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const jobRoutes = require('./routes/jobs');
const productRoutes = require('./routes/products');
const searchRoutes = require('./routes/search');
const seedRoutes = require('./routes/seed');

const app = express();

// ── Security & Parsing ──
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// ── Routes ──
app.get('/', (req, res) => {
  res.json({
    name: 'Daintree API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      jobs: '/api/jobs',
      products: '/api/products',
      search: '/api/search?q=keyword',
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/products', productRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/seed', seedRoutes);

// ── 404 ──
app.all('*', (req, res) => {
  res.status(404).json({ error: `Route ${req.originalUrl} not found.` });
});

// ── Global Error Handler ──
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error.' });
});

// ── Start ──
const BASE_PORT = Number(process.env.PORT) || 5000;
const MAX_PORT_TRIES = 15;

connectDB().then(() => {
  const server = http.createServer(app);
  let port = BASE_PORT;
  let tries = 0;

  const onListening = () => {
    if (port !== BASE_PORT) {
      console.warn(`⚠️ Using port ${port} instead of ${BASE_PORT}`);
    }

    console.log(`\n🚀 Daintree API running on:`);
    console.log(`👉 Local:   http://localhost:${port}`);
    console.log(`👉 Network: http://0.0.0.0:${port}`);
    console.log(`Environment: ${process.env.NODE_ENV}\n`);
  };

  const tryListen = () => {
    server.removeAllListeners('listening');
    server.once('listening', onListening);

    // 🔥 أهم تعديل هنا
    server.listen(port, '0.0.0.0');
  };

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && tries < MAX_PORT_TRIES) {
      tries++;
      const prev = port;
      port++;
      console.warn(`Port ${prev} busy → trying ${port}...`);
      setImmediate(tryListen);
    } else {
      console.error(err);

      if (err.code === 'EADDRINUSE') {
        console.error(
          `Stop process on port ${BASE_PORT}:
netstat -ano | findstr :5000
taskkill /PID <pid> /F`
        );
      }

      process.exit(1);
    }
  });

  tryListen();
});