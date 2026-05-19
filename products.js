const express = require('express')
const router = express.Router()
const Product = require('../models/Product')

// ➤ ADD PRODUCT
router.post('/add', async (req, res) => {
  try {
    const newProduct = new Product(req.body)
    await newProduct.save()
    res.json({ message: "Product added successfully" })
  } catch (err) {
    res.status(500).json(err)
  }
})

// ➤ GET ALL PRODUCTS
router.get('/', async (req, res) => {
  try {
    const products = await Product.find()
    res.json(products)
  } catch (err) {
    res.status(500).json(err)
  }
})

// ➤ UPDATE PRODUCT
router.put('/:id', async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, req.body)
    res.json({ message: "Product updated" })
  } catch (err) {
    res.status(500).json(err)
  }
})

// ➤ DELETE PRODUCT
router.delete('/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id)
    res.json({ message: "Product deleted" })
  } catch (err) {
    res.status(500).json(err)
  }
})

module.exports = router