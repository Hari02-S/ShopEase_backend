const mongoose = require('mongoose')

const membershipSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    enum: ['Silver', 'Gold', 'Platinum']
  },
  discount: {
    type: Number,
    required: true
  },
  cashback: {
    type: Number,
    required: true
  },
  vipSupport: {
    type: Boolean,
    default: false
  },
  price: {
    type: Number,
    required: true
  }
})

module.exports = mongoose.model('Membership', membershipSchema)