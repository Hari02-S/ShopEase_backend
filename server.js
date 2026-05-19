const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')
const http = require('http')
const { Server } = require('socket.io')

dotenv.config()

const app = express()

// middleware
app.use(cors())
app.use(express.json())

/* =========================
   ROUTES IMPORT
========================= */
const authRoutes = require('./routes/auth')
const productRoutes = require('./routes/products')
const orderRoutes = require('./routes/orders')
const chatRoutes = require('./routes/chat')   // ✅ CHAT ADDED

/* =========================
   ROUTES USE
========================= */
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/chat', chatRoutes)  // ✅ CHAT ROUTE CONNECTED

/* =========================
   MONGODB CONNECTION
========================= */
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB Connected'))

/* =========================
   RAZORPAY KEYS (FUTURE USE)
========================= */
const RAZORPAY_KEY = process.env.RAZORPAY_KEY
const RAZORPAY_SECRET = process.env.RAZORPAY_SECRET

/* =========================
   TEST ROUTE
========================= */
app.get('/', (req, res) => {
  res.send('Backend Running')
})

/* =========================
   SOCKET.IO SETUP (LIVE TRACKING)
========================= */

const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: "*"
  }
})

io.on('connection', (socket) => {
  console.log('User connected:', socket.id)

  // join order room
  socket.on('join_order', (orderId) => {
    socket.join(orderId)
  })

  // live location update
  socket.on('location_update', (data) => {
    io.to(data.orderId).emit('live_location', data)
  })

  socket.on('disconnect', () => {
    console.log('User disconnected')
  })
})

/* =========================
   START SERVER
========================= */

server.listen(5000, () => {
  console.log('Server Running with Socket.IO')
})