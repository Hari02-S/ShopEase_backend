const express = require('express')
const router = express.Router()
const Product = require('../models/Product')
const authenticate = require('../middleware/auth')

// GET ALL PRODUCTS (public)
router.get('/', async (req, res) => {
  try {
    const products = await Product.find()
    res.json(products)
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch products" })
  }
})

// ADD PRODUCT (auth required)
router.post('/add', authenticate, async (req, res) => {
  try {
    const { title, price, image, category } = req.body

    if (!title || !price || !image || !category) {
      return res.status(400).json({ message: "All fields are required: title, price, image, category" })
    }

    if (typeof price !== 'number' || price <= 0) {
      return res.status(400).json({ message: "Price must be a positive number" })
    }

    const newProduct = new Product({ title, price, image, category })
    await newProduct.save()
    res.json({ message: "Product added successfully" })
  } catch (err) {
    res.status(500).json({ message: "Failed to add product" })
  }
})

// UPDATE PRODUCT (auth required)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!updated) {
      return res.status(404).json({ message: "Product not found" })
    }
    res.json({ message: "Product updated" })
  } catch (err) {
    res.status(500).json({ message: "Failed to update product" })
  }
})

// DELETE PRODUCT (auth required)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id)
    if (!deleted) {
      return res.status(404).json({ message: "Product not found" })
    }
    res.json({ message: "Product deleted" })
  } catch (err) {
    res.status(500).json({ message: "Failed to delete product" })
  }
})

module.exports = router
