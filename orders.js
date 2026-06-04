const express = require('express')
const router = express.Router()
const Order = require('../models/Order')

// ✅ ADD EMAIL SERVICE HERE
const sendEmail = require('../services/emailService')


// ➤ PLACE ORDER
router.post('/place', async (req, res) => {
  try {
    const newOrder = new Order(req.body)
    await newOrder.save()

    // 📧 SEND EMAIL AFTER ORDER (non-blocking — don't fail the order if email fails)
    if (req.body.email) {
      try {
        await sendEmail(
          req.body.email,
          "Order Confirmed 🛒",
          "Your order has been placed successfully!"
        )
      } catch (emailErr) {
        console.error('Order confirmation email failed:', emailErr.message)
      }
    }

    res.json({ message: "Order placed successfully" })

  } catch (err) {
    console.error('Place order error:', err.message)
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message })
    }
    res.status(500).json({ error: "Failed to place order" })
  }
})


// ➤ GET ALL ORDERS
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find()
    res.json(orders)
  } catch (err) {
    console.error('Get orders error:', err.message)
    res.status(500).json({ error: "Failed to fetch orders" })
  }
})


// ➤ GET SINGLE ORDER (TRACK ORDER)
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ error: "Order not found" })
    }
    res.json(order)
  } catch (err) {
    console.error('Get order error:', err.message)
    if (err.name === 'CastError') {
      return res.status(400).json({ error: "Invalid order ID" })
    }
    res.status(500).json({ error: "Failed to fetch order" })
  }
})

module.exports = router