const express = require('express')
const Order = require('../models/Order')
const sendEmail = require('../services/emailService')
const asyncHandler = require('../middleware/asyncHandler')

const router = express.Router()

// PLACE ORDER
router.post('/place', asyncHandler(async (req, res) => {
  const newOrder = new Order(req.body)
  await newOrder.save()

  if (req.body.email) {
    await sendEmail(
      req.body.email,
      "Order Confirmed",
      "Your order has been placed successfully!"
    )
  }

  res.json({ message: "Order placed successfully" })
}))

// GET ALL ORDERS
router.get('/', asyncHandler(async (req, res) => {
  const orders = await Order.find()
  res.json(orders)
}))

// GET SINGLE ORDER (TRACK ORDER)
router.get('/:id', asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
  res.json(order)
}))

module.exports = router
