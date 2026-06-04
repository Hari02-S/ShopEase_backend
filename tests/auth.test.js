const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// Mock dependencies before requiring the router
jest.mock('bcryptjs')
jest.mock('jsonwebtoken')
jest.mock('../models/User')

const User = require('../models/User')

// Helper to create mock req/res
function mockReqRes(body = {}, params = {}) {
  const req = { body, params }
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(data) {
      this.body = data
      return this
    }
  }
  return { req, res }
}

// Extract route handlers from express router
function getHandler(router, method, path) {
  const layer = router.stack.find(
    (l) => l.route && l.route.path === path && l.route.methods[method]
  )
  if (!layer) throw new Error(`No ${method} handler for ${path}`)
  return layer.route.stack[0].handle
}

describe('Auth Routes', () => {
  let router

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret'
    router = require('../routes/auth')
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('POST /register', () => {
    const handler = () => getHandler(router, 'post', '/register')

    it('should register a user successfully', async () => {
      const { req, res } = mockReqRes({
        name: 'John',
        email: 'john@test.com',
        password: 'password123'
      })

      bcrypt.hash.mockResolvedValue('hashed_password')
      User.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue(true)
      }))

      await handler()(req, res)

      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10)
      expect(User).toHaveBeenCalledWith({
        name: 'John',
        email: 'john@test.com',
        password: 'hashed_password'
      })
      expect(res.body).toEqual({ message: 'User registered successfully' })
    })

    it('should return 500 on error', async () => {
      const { req, res } = mockReqRes({
        name: 'John',
        email: 'john@test.com',
        password: 'password123'
      })

      bcrypt.hash.mockRejectedValue(new Error('Hash error'))

      await handler()(req, res)

      expect(res.statusCode).toBe(500)
    })
  })

  describe('POST /login', () => {
    const handler = () => getHandler(router, 'post', '/login')

    it('should return 400 if user not found', async () => {
      const { req, res } = mockReqRes({
        email: 'noone@test.com',
        password: 'pass'
      })

      User.findOne = jest.fn().mockResolvedValue(null)

      await handler()(req, res)

      expect(res.statusCode).toBe(400)
      expect(res.body).toEqual({ message: 'User not found' })
    })

    it('should return 400 if password does not match', async () => {
      const { req, res } = mockReqRes({
        email: 'john@test.com',
        password: 'wrongpass'
      })

      User.findOne = jest.fn().mockResolvedValue({
        _id: 'user123',
        email: 'john@test.com',
        password: 'hashed'
      })
      bcrypt.compare.mockResolvedValue(false)

      await handler()(req, res)

      expect(res.statusCode).toBe(400)
      expect(res.body).toEqual({ message: 'Invalid password' })
    })

    it('should return token and user on successful login', async () => {
      const mockUser = {
        _id: 'user123',
        email: 'john@test.com',
        password: 'hashed'
      }
      const { req, res } = mockReqRes({
        email: 'john@test.com',
        password: 'password123'
      })

      User.findOne = jest.fn().mockResolvedValue(mockUser)
      bcrypt.compare.mockResolvedValue(true)
      jwt.sign.mockReturnValue('mock-token')

      await handler()(req, res)

      expect(jwt.sign).toHaveBeenCalledWith(
        { id: 'user123' },
        'test-secret',
        { expiresIn: '1d' }
      )
      expect(res.body).toEqual({ token: 'mock-token', user: mockUser })
    })

    it('should return 500 on error', async () => {
      const { req, res } = mockReqRes({
        email: 'john@test.com',
        password: 'pass'
      })

      User.findOne = jest.fn().mockRejectedValue(new Error('DB error'))

      await handler()(req, res)

      expect(res.statusCode).toBe(500)
    })
  })
})
