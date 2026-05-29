const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGINS ||
  'http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth',              require('./routes/authRoutes'));
app.use('/api/students',          require('./routes/studentRoutes'));
app.use('/api/clubs',             require('./routes/clubRoutes'));
app.use('/api/events',            require('./routes/eventRoutes'));
app.use('/api/participation',     require('./routes/participationRoutes'));
app.use('/api/register-request',  require('./routes/registrationRoutes'));

app.get('/api/health', (req, res) => res.json({ status: 'OK' }));
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => { console.error(err.stack); res.status(500).json({ message: 'Server error' }); });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
