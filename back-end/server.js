require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const morgan = require("morgan");
const cors = require("cors");
const app = express();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const carRoutes = require("./routes/carRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const adminRoutes = require("./routes/adminRoutes");
const errorHandler = require("./middlewares/errorHandler");

// Middleware
const compressionMiddleware = require('./middlewares/compression');
const { apiLimiter, authLimiter, bookingLimiter, uploadLimiter } = require('./middlewares/rateLimiter');
const { cacheMiddleware } = require('./middlewares/caching');

app.use(compressionMiddleware);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan("dev"));

// Configure CORS to allow requests from our frontend
app.use(cors({
  origin: ['http://localhost:8080', 'http://localhost:8081', 'http://localhost:8082', 'http://localhost:8083', 'http://localhost:8085', 'http://127.0.0.1:8080', 'http://127.0.0.1:8081', 'http://127.0.0.1:8082', 'http://127.0.0.1:8083', 'http://127.0.0.1:8085', 'http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true, // Allow credentials (cookies, authorization headers)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  optionsSuccessStatus: 200 // Some legacy browsers choke on 204
}));

// Handle preflight requests
app.options('*', cors());

// Apply rate limiting
app.use('/auth', authLimiter);
app.use('/bookings', bookingLimiter);
app.use('/users/avatar', uploadLimiter);
app.use('/products', uploadLimiter);
app.use(apiLimiter);

// Static files
app.use('/uploads', express.static('uploads'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  });
});

// Root endpoint for basic connectivity check
app.get('/', (req, res) => {
  res.json({
    message: 'Car Maintenance API Server',
    status: 'Running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Apply caching to read-heavy routes with optimized TTL for better performance
// app.use('/users', cacheMiddleware(60)); // 60 seconds cache for user data - disabled for debugging
app.use('/products', cacheMiddleware(120)); // 120 seconds cache for products (less frequent changes)
app.use('/mechanics', cacheMiddleware(45)); // 45 seconds cache for mechanics

// Routes
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use("/orders", orderRoutes);
app.use("/cars", carRoutes);
app.use("/bookings", bookingRoutes);

// Add notification routes
const notificationRoutes = require("./routes/notificationRoutes");
app.use("/notifications", notificationRoutes);

// Add admin routes
app.use("/admin", adminRoutes);

// Error Handler
app.use(errorHandler);

// DB Connection & Server Start
const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0'; // Listen on all network interfaces
const MONGO_URI = process.env.MONGO_URI;

// MongoDB connection options
const dbOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  // Remove the deprecated options
  // useCreateIndex: true,
  // useFindAndModify: false
};

// Connect to MongoDB
mongoose.connect(MONGO_URI, dbOptions)
  .then(() => {
    console.log('✅ Connected to MongoDB successfully!');
    app.listen(PORT, HOST, () => {
      console.log(`🚀 Server is running on http://${HOST}:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('Please check if MongoDB is running and the connection string is correct.');
    process.exit(1);
  });

// Handle MongoDB connection events
mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to DB');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected from DB');
});

// Handle application termination
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('Mongoose connection closed due to app termination');
  process.exit(0);
});
