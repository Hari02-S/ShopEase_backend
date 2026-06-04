const nodemailer = require('nodemailer')

jest.mock('nodemailer')

describe('Email Service', () => {
  let sendEmail
  let mockSendMail

  beforeEach(() => {
    jest.resetModules()

    mockSendMail = jest.fn()

    const nodemailerMock = require('nodemailer')
    nodemailerMock.createTransport.mockReturnValue({
      sendMail: mockSendMail
    })

    process.env.EMAIL_USER = 'test@gmail.com'
    process.env.EMAIL_PASS = 'testpass'

    sendEmail = require('../services/emailService')
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should send an email successfully', async () => {
    mockSendMail.mockResolvedValue({ messageId: '123' })

    await sendEmail('recipient@test.com', 'Test Subject', 'Test body')

    expect(mockSendMail).toHaveBeenCalledWith({
      from: 'test@gmail.com',
      to: 'recipient@test.com',
      subject: 'Test Subject',
      text: 'Test body'
    })
  })

  it('should handle email send failure gracefully', async () => {
    mockSendMail.mockRejectedValue(new Error('SMTP error'))
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation()

    await sendEmail('recipient@test.com', 'Subject', 'Body')

    expect(consoleSpy).toHaveBeenCalledWith(
      '❌ Email error:',
      expect.any(Error)
    )
    consoleSpy.mockRestore()
  })

  it('should create transport with correct config', () => {
    const nodemailerMock = require('nodemailer')
    expect(nodemailerMock.createTransport).toHaveBeenCalledWith({
      service: 'gmail',
      auth: {
        user: 'test@gmail.com',
        pass: 'testpass'
      }
    })
  })
})
