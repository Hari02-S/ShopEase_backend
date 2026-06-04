const express = require('express')
const router = express.Router()
const Order = require('../models/Order')
const sendEmail = require('../services/emailService')
const authenticate = require('../middleware/auth')
const { validateEmail } = require('../middleware/validate')

// PLACE ORDER (auth required)
router.post('/place', authenticate, async (req, res) => {
  try {
    const { products, paymentMethod, email } = req.body

    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "At least one product is required" })
    }

    const newOrder = new Order({
      user: req.user.id,
      products,
      paymentMethod
    })
    await newOrder.save()

    if (email && validateEmail(email)) {
      await sendEmail(
        email,
        "Order Confirmed",
        "Your order has been placed successfully!"
      )
    }

    res.json({ message: "Order placed successfully" })

  } catch (err) {
    res.status(500).json({ message: "Failed to place order" })
  }
})

// GET ALL ORDERS (auth required)
router.get('/', authenticate, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
    res.json(orders)
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch orders" })
  }
})

// GET SINGLE ORDER (auth required)
router.get('/:id', authenticate, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" })
    }
    res.json(order)
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch order" })
  }
})

module.exports = router
