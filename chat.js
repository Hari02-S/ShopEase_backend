const express = require('express')
const router = express.Router()

// 🤖 Simple AI Chat Logic
router.post('/', async (req, res) => {
  try {
    const { message } = req.body

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: "Message is required and must be a string" })
    }

    let reply = ""

    const msg = message.toLowerCase()

    // 🛒 Product help
    if (msg.includes("product")) {
      reply = "You can browse products in our shop section. We have fresh items available."
    }

    // 💸 Refund help
    else if (msg.includes("refund")) {
      reply = "Refunds are processed within 3-5 business days after approval."
    }

    // 🚚 Order help
    else if (msg.includes("order")) {
      reply = "You can track your order in the Orders section using your order ID."
    }

    // 🧠 default reply
    else {
      reply = "Hi 👋 I am your ShopEase assistant. I can help with orders, products, and refunds."
    }

    res.json({ reply })

  } catch (err) {
    res.status(500).json({ error: "Chat error" })
  }
})

module.exports = router