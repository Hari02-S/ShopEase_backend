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

describe('Chat Routes', () => {
  let router

  beforeAll(() => {
    router = require('../routes/chat')
  })

  describe('POST /', () => {
    const handler = () => getHandler(router, 'post', '/')

    it('should reply about products when message contains "product"', async () => {
      const { req, res } = mockReqRes({ message: 'Tell me about a product' })

      await handler()(req, res)

      expect(res.body.reply).toContain('browse products')
    })

    it('should reply about refunds when message contains "refund"', async () => {
      const { req, res } = mockReqRes({ message: 'I want a refund' })

      await handler()(req, res)

      expect(res.body.reply).toContain('Refunds are processed')
    })

    it('should reply about orders when message contains "order"', async () => {
      const { req, res } = mockReqRes({ message: 'Where is my order?' })

      await handler()(req, res)

      expect(res.body.reply).toContain('track your order')
    })

    it('should give default reply for unknown messages', async () => {
      const { req, res } = mockReqRes({ message: 'hello' })

      await handler()(req, res)

      expect(res.body.reply).toContain('ShopEase assistant')
    })

    it('should be case-insensitive', async () => {
      const { req, res } = mockReqRes({ message: 'PRODUCT info please' })

      await handler()(req, res)

      expect(res.body.reply).toContain('browse products')
    })

    it('should return 500 if message is undefined (error case)', async () => {
      const { req, res } = mockReqRes({})

      await handler()(req, res)

      expect(res.statusCode).toBe(500)
      expect(res.body).toEqual({ error: 'Chat error' })
    })
  })
})
