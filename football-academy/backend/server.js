const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Route importlari
const studentsRoute = require('./routes/students');
const groupsRoute = require('./routes/groups');
const attendanceRoute = require('./routes/attendance');
const paymentsRoute = require('./routes/payments');
const statisticsRoute = require('./routes/statistics');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB ulanishi (agar MongoDB ishlamasa, xatolik beradi)
try {
  connectDB();
} catch (error) {
  console.error('MongoDB ulanish xatoligi:', error.message);
}

// Route'lar
app.use('/api/students', studentsRoute);
app.use('/api/groups', groupsRoute);
app.use('/api/attendance', attendanceRoute);
app.use('/api/payments', paymentsRoute);
app.use('/api/statistics', statisticsRoute);

// Asosiy sahifa
app.get('/', (req, res) => {
  res.json({ 
    message: 'Football Academy API',
    version: '1.0.0',
    endpoints: [
      '/api/students',
      '/api/groups',
      '/api/attendance',
      '/api/payments',
      '/api/statistics'
    ]
  });
});

// 404 handler - barcha route'lardan keyin
app.use((req, res) => {
  res.status(404).json({ message: 'Route topilmadi', path: req.path });
});

// Xatoliklarni ushlash
app.use((err, req, res, next) => {
  console.error('Server xatoligi:', err);
  res.status(500).json({ message: 'Server xatoligi: ' + err.message });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server ishga tushdi: http://localhost:${PORT}`);
});
