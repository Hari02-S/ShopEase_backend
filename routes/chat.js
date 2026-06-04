const express = require('express')
const asyncHandler = require('../middleware/asyncHandler')

const router = express.Router()

// Simple AI Chat Logic
router.post('/', asyncHandler(async (req, res) => {
  const { message } = req.body

  let reply = ""

  const msg = message.toLowerCase()

  if (msg.includes("product")) {
    reply = "You can browse products in our shop section. We have fresh items available."
  }

  else if (msg.includes("refund")) {
    reply = "Refunds are processed within 3-5 business days after approval."
  }

  else if (msg.includes("order")) {
    reply = "You can track your order in the Orders section using your order ID."
  }

  else {
    reply = "Hi! I am your ShopEase assistant. I can help with orders, products, and refunds."
  }

  res.json({ reply })
}))

module.exports = router
