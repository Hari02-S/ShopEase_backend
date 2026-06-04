const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const { validateRegistration, validateLogin } = require('../middleware/validate')

const router = express.Router()

// REGISTER
router.post('/register', validateRegistration, async (req, res) => {
  try {
    const { name, email, password } = req.body

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword
    })

    await user.save()

    res.json({ message: "User registered successfully" })

  } catch (err) {
    res.status(500).json({ message: "Registration failed. Please try again." })
  }
})

// LOGIN
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email: email.toLowerCase().trim() })

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" })
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" })
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not configured')
      return res.status(500).json({ message: "Server configuration error" })
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    )

    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        membership: user.membership
      }
    })

  } catch (err) {
    res.status(500).json({ message: "Login failed. Please try again." })
  }
})

module.exports = router
