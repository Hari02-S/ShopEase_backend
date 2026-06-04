const express = require('express')
const Product = require('../models/Product')
const asyncHandler = require('../middleware/asyncHandler')

const router = express.Router()

// ADD PRODUCT
router.post('/add', asyncHandler(async (req, res) => {
  const newProduct = new Product(req.body)
  await newProduct.save()
  res.json({ message: "Product added successfully" })
}))

// GET ALL PRODUCTS
router.get('/', asyncHandler(async (req, res) => {
  const products = await Product.find()
  res.json(products)
}))

// UPDATE PRODUCT
router.put('/:id', asyncHandler(async (req, res) => {
  await Product.findByIdAndUpdate(req.params.id, req.body)
  res.json({ message: "Product updated" })
}))

// DELETE PRODUCT
router.delete('/:id', asyncHandler(async (req, res) => {
  await Product.findByIdAndDelete(req.params.id)
  res.json({ message: "Product deleted" })
}))

module.exports = router
