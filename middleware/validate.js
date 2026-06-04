const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ message: "Name must be at least 2 characters." })
  }

  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ message: "A valid email is required." })
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." })
  }

  next()
}

const validateLogin = (req, res, next) => {
  const { email, password } = req.body

  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ message: "A valid email is required." })
  }

  if (!password) {
    return res.status(400).json({ message: "Password is required." })
  }

  next()
}

const validateEmail = (email) => {
  return emailRegex.test(email)
}

module.exports = { validateRegistration, validateLogin, validateEmail }
