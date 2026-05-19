const mongoose = require('mongoose')

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  products: [
    {
      productId: String,
      quantity: Number
    }
  ],
  paymentMethod: {
    type: String
  },
  status: {
    type: String,
    default: "pending"
  }
})

module.exports = mongoose.model('Order', orderSchema)