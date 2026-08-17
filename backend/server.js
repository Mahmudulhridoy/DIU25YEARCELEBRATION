require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const pool = require('./config/db');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const paymentRoutes = require('./routes/payment');
const eventRoutes = require('./routes/events');
const adminRoutes = require('./routes/admin');
const passRoutes = require('./routes/passes');
const statsRoutes = require('./routes/stats');
const { startAutoDeleteJob } = require('./cron/autoDelete');

const app = express();

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Create backend/.env and set JWT_SECRET before starting the server.');
  process.exit(1);
}

// SECURITY: sets standard protective headers (clickjacking, MIME-sniffing,
// etc). Cheap to add, meaningfully reduces the site's default attack surface.
app.use(helmet());

// SECURITY: fail safe instead of falling back to '*'. If CLIENT_URL isn't
// configured, default to the local dev frontend rather than allowing any
// origin — a wildcard CORS policy on an API that issues auth tokens is a
// real risk if this ever reaches a real deployment un-configured.
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

// SECURITY: rate limit auth endpoints against brute-force login attempts
// and mass fake registrations flooding the admin approval queue.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { error: 'Too many attempts. Please try again in a few minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

// SECURITY: rate limit payment submissions to slow down anyone trying to
// spam fake transaction IDs into the verification queue.
const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many payment attempts. Please try again in a few minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    console.error('Health check database error:', err);
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/payment', paymentLimiter, paymentRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/passes', passRoutes);
app.use('/api/stats', statsRoutes);

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.use((err, req, res, next) => {
  console.error(err);
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON request body' });
  }
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`DIU 25 backend running on http://localhost:${PORT}`);
  startAutoDeleteJob();
});
