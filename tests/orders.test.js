jest.mock('../models/Order')
jest.mock('../services/emailService')

const Order = require('../models/Order')
const sendEmail = require('../services/emailService')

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

function getHandler(router, method, path) {
  const layer = router.stack.find(
    (l) => l.route && l.route.path === path && l.route.methods[method]
  )
  if (!layer) throw new Error(`No ${method} handler for ${path}`)
  return layer.route.stack[0].handle
}

describe('Orders Routes', () => {
  let router

  beforeAll(() => {
    router = require('../routes/orders')
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('POST /place', () => {
    const handler = () => getHandler(router, 'post', '/place')

    it('should place an order successfully', async () => {
      const { req, res } = mockReqRes({
        user: 'user123',
        products: [{ productId: 'p1', quantity: 2 }],
        paymentMethod: 'card'
      })

      Order.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue(true)
      }))

      await handler()(req, res)

      expect(Order).toHaveBeenCalledWith(req.body)
      expect(res.body).toEqual({ message: 'Order placed successfully' })
    })

    it('should send email if email is provided', async () => {
      const { req, res } = mockReqRes({
        user: 'user123',
        products: [{ productId: 'p1', quantity: 1 }],
        email: 'test@mail.com'
      })

      Order.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue(true)
      }))
      sendEmail.mockResolvedValue(true)

      await handler()(req, res)

      expect(sendEmail).toHaveBeenCalledWith(
        'test@mail.com',
        'Order Confirmed 🛒',
        'Your order has been placed successfully!'
      )
      expect(res.body).toEqual({ message: 'Order placed successfully' })
    })

    it('should not send email if email is not provided', async () => {
      const { req, res } = mockReqRes({
        user: 'user123',
        products: [{ productId: 'p1', quantity: 1 }]
      })

      Order.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue(true)
      }))

      await handler()(req, res)

      expect(sendEmail).not.toHaveBeenCalled()
    })

    it('should return 500 on error', async () => {
      const { req, res } = mockReqRes({})

      Order.mockImplementation(() => ({
        save: jest.fn().mockRejectedValue(new Error('DB error'))
      }))

      await handler()(req, res)

      expect(res.statusCode).toBe(500)
    })
  })

  describe('GET /', () => {
    const handler = () => getHandler(router, 'get', '/')

    it('should return all orders', async () => {
      const mockOrders = [
        { _id: 'o1', status: 'pending' },
        { _id: 'o2', status: 'delivered' }
      ]
      Order.find = jest.fn().mockResolvedValue(mockOrders)

      const { req, res } = mockReqRes()

      await handler()(req, res)

      expect(Order.find).toHaveBeenCalled()
      expect(res.body).toEqual(mockOrders)
    })

    it('should return 500 on error', async () => {
      Order.find = jest.fn().mockRejectedValue(new Error('DB error'))

      const { req, res } = mockReqRes()

      await handler()(req, res)

      expect(res.statusCode).toBe(500)
    })
  })

  describe('GET /:id', () => {
    const handler = () => getHandler(router, 'get', '/:id')

    it('should return a single order by id', async () => {
      const mockOrder = { _id: 'o1', status: 'pending' }
      Order.findById = jest.fn().mockResolvedValue(mockOrder)

      const { req, res } = mockReqRes({}, { id: 'o1' })

      await handler()(req, res)

      expect(Order.findById).toHaveBeenCalledWith('o1')
      expect(res.body).toEqual(mockOrder)
    })

    it('should return 500 on error', async () => {
      Order.findById = jest.fn().mockRejectedValue(new Error('DB error'))

      const { req, res } = mockReqRes({}, { id: 'bad' })

      await handler()(req, res)

      expect(res.statusCode).toBe(500)
    })
  })
})
