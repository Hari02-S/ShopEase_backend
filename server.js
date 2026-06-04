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
.catch((err) => {
  console.error('MongoDB connection error:', err.message)
  process.exit(1)
})

/* =========================
   TEST ROUTE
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
    origin: "*"
  }
})

io.on('connection', (socket) => {
  console.log('User connected:', socket.id)

  socket.on('join_order', (orderId) => {
    socket.join(orderId)
  })

  socket.on('location_update', (data) => {
    io.to(data.orderId).emit('live_location', data)
  })

  socket.on('disconnect', () => {
    console.log('User disconnected')
  })
})

/* =========================
   GLOBAL ERROR HANDLER
========================= */

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message)
  res.status(500).json({ error: 'Internal server error' })
})

/* =========================
   PROCESS ERROR HANDLERS
========================= */

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason)
})

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message)
  process.exit(1)
})

/* =========================
   START SERVER
========================= */

server.listen(5000, () => {
  console.log('Server Running with Socket.IO')
})