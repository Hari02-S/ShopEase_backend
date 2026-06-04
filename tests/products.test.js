jest.mock('../models/Product')

const Product = require('../models/Product')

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

describe('Products Routes', () => {
  let router

  beforeAll(() => {
    router = require('../routes/products')
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('POST /add', () => {
    const handler = () => getHandler(router, 'post', '/add')

    it('should add a product successfully', async () => {
      const { req, res } = mockReqRes({
        title: 'Test Product',
        price: 100,
        image: 'http://img.com/p.jpg',
        category: 'electronics'
      })

      Product.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue(true)
      }))

      await handler()(req, res)

      expect(Product).toHaveBeenCalledWith(req.body)
      expect(res.body).toEqual({ message: 'Product added successfully' })
    })

    it('should return 500 on save error', async () => {
      const { req, res } = mockReqRes({ title: 'Bad' })

      Product.mockImplementation(() => ({
        save: jest.fn().mockRejectedValue(new Error('Validation error'))
      }))

      await handler()(req, res)

      expect(res.statusCode).toBe(500)
    })
  })

  describe('GET /', () => {
    const handler = () => getHandler(router, 'get', '/')

    it('should return all products', async () => {
      const mockProducts = [
        { title: 'A', price: 10 },
        { title: 'B', price: 20 }
      ]
      Product.find = jest.fn().mockResolvedValue(mockProducts)

      const { req, res } = mockReqRes()

      await handler()(req, res)

      expect(Product.find).toHaveBeenCalled()
      expect(res.body).toEqual(mockProducts)
    })

    it('should return 500 on error', async () => {
      Product.find = jest.fn().mockRejectedValue(new Error('DB error'))

      const { req, res } = mockReqRes()

      await handler()(req, res)

      expect(res.statusCode).toBe(500)
    })
  })

  describe('PUT /:id', () => {
    const handler = () => getHandler(router, 'put', '/:id')

    it('should update a product', async () => {
      const { req, res } = mockReqRes(
        { title: 'Updated' },
        { id: 'prod123' }
      )

      Product.findByIdAndUpdate = jest.fn().mockResolvedValue(true)

      await handler()(req, res)

      expect(Product.findByIdAndUpdate).toHaveBeenCalledWith('prod123', req.body)
      expect(res.body).toEqual({ message: 'Product updated' })
    })

    it('should return 500 on update error', async () => {
      const { req, res } = mockReqRes({ title: 'X' }, { id: 'bad' })

      Product.findByIdAndUpdate = jest.fn().mockRejectedValue(new Error('Error'))

      await handler()(req, res)

      expect(res.statusCode).toBe(500)
    })
  })

  describe('DELETE /:id', () => {
    const handler = () => getHandler(router, 'delete', '/:id')

    it('should delete a product', async () => {
      const { req, res } = mockReqRes({}, { id: 'prod123' })

      Product.findByIdAndDelete = jest.fn().mockResolvedValue(true)

      await handler()(req, res)

      expect(Product.findByIdAndDelete).toHaveBeenCalledWith('prod123')
      expect(res.body).toEqual({ message: 'Product deleted' })
    })

    it('should return 500 on delete error', async () => {
      const { req, res } = mockReqRes({}, { id: 'bad' })

      Product.findByIdAndDelete = jest.fn().mockRejectedValue(new Error('Error'))

      await handler()(req, res)

      expect(res.statusCode).toBe(500)
    })
  })
})
