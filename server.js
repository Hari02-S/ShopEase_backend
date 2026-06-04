const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')
const http = require('http')
const { Server } = require('socket.io')

dotenv.config()

const app = express()

// middleware
const corsOptions = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}
app.use(cors(corsOptions))
app.use(express.json({ limit: '1mb' }))

/* =========================
   ROUTES IMPORT
========================= */
const authRoutes = require('./routes/auth')
const productRoutes = require('./routes/products')
const orderRoutes = require('./routes/orders')
const chatRoutes = require('./routes/chat')

/* =========================
   ROUTES USE
========================= */
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/chat', chatRoutes)

/* =========================
   MONGODB CONNECTION
========================= */
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB Connected'))
.catch((err) => console.error('MongoDB connection error:', err.message))

/* =========================
   HEALTH CHECK
========================= */
app.get('/', (req, res) => {
  res.send('Backend Running')
})

/* =========================
   SOCKET.IO SETUP
========================= */

const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
})

io.on('connection', (socket) => {
  socket.on('join_order', (orderId) => {
    socket.join(orderId)
  })

  socket.on('location_update', (data) => {
    io.to(data.orderId).emit('live_location', data)
  })

  socket.on('disconnect', () => {})
})

/* =========================
   START SERVER
========================= */
const PORT = process.env.PORT || 5000

server.listen(PORT, () => {
  console.log(`Server Running on port ${PORT}`)
})
