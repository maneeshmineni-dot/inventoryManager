require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const seedData = require('./database/seed_data');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const forecastRoutes = require('./routes/forecasts');
const scenarioRoutes = require('./routes/scenarios');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Healthcheck Route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'StockPulse AI - Neumorphic Inventory Forecasting Assistant',
    timestamp: new Date().toISOString(),
    database: require('./config/db').isSupabaseConfigured ? 'Supabase PostgreSQL' : 'SQLite / Local Embedded Fallback'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/forecasts', forecastRoutes);
app.use('/api/scenarios', scenarioRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Serve Frontend Production Build Static Files
const clientDistPath = path.join(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  console.log(`🌐 Serving production frontend static bundle from ${clientDistPath}`);
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Error Handling Middleware
app.use(errorHandler);

// Initialize DB Seed and Start Server
async function startServer() {
  await seedData();
  app.listen(PORT, () => {
    console.log(`🚀 StockPulse AI Server running on http://localhost:${PORT}`);
    console.log(`📊 Health Check: http://localhost:${PORT}/api/health`);
  });
}

startServer();
