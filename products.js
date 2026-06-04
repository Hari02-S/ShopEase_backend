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
    console.error('Add product error:', err.message)
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message })
    }
    res.status(500).json({ error: "Failed to add product" })
  }
})

// ➤ GET ALL PRODUCTS
router.get('/', async (req, res) => {
  try {
    const products = await Product.find()
    res.json(products)
  } catch (err) {
    console.error('Get products error:', err.message)
    res.status(500).json({ error: "Failed to fetch products" })
  }
})

// ➤ UPDATE PRODUCT
router.put('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body)
    if (!product) {
      return res.status(404).json({ error: "Product not found" })
    }
    res.json({ message: "Product updated" })
  } catch (err) {
    console.error('Update product error:', err.message)
    if (err.name === 'CastError') {
      return res.status(400).json({ error: "Invalid product ID" })
    }
    res.status(500).json({ error: "Failed to update product" })
  }
})

// ➤ DELETE PRODUCT
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) {
      return res.status(404).json({ error: "Product not found" })
    }
    res.json({ message: "Product deleted" })
  } catch (err) {
    console.error('Delete product error:', err.message)
    if (err.name === 'CastError') {
      return res.status(400).json({ error: "Invalid product ID" })
    }
    res.status(500).json({ error: "Failed to delete product" })
  }
})

module.exports = router