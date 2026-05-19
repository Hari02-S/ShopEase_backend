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

    // 📧 SEND EMAIL AFTER ORDER
    if (req.body.email) {
      await sendEmail(
        req.body.email,
        "Order Confirmed 🛒",
        "Your order has been placed successfully!"
      )
    }

    res.json({ message: "Order placed successfully" })

  } catch (err) {
    res.status(500).json(err)
  }
})


// ➤ GET ALL ORDERS
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find()
    res.json(orders)
  } catch (err) {
    res.status(500).json(err)
  }
})


// ➤ GET SINGLE ORDER (TRACK ORDER)
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    res.json(order)
  } catch (err) {
    res.status(500).json(err)
  }
})

module.exports = router