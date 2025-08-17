import { http, HttpResponse } from 'msw'

interface PaymentRequest {
  fullName: string
  email: string
  cardNumber: string
  expiryDate: string
  cvv: string
  amount: string
}

export const handlers = [
  // Payment processing endpoint
  http.post('/api/payment', async ({ request }) => {
    const body = await request.json() as PaymentRequest
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Mock validation and different response scenarios
    const { fullName, email, cardNumber, amount } = body
    
    // Simulate validation errors
    if (!fullName || !email || !cardNumber || !amount) {
      return HttpResponse.json(
        { 
          success: false, 
          error: 'Missing required fields',
          code: 'VALIDATION_ERROR'
        },
        { status: 400 }
      )
    }
    
    // Simulate card decline for specific test cases
    if (cardNumber.includes('4000000000000002')) {
      return HttpResponse.json(
        { 
          success: false, 
          error: 'Your card was declined. Please try a different payment method.',
          code: 'CARD_DECLINED'
        },
        { status: 402 }
      )
    }
    
    // Simulate insufficient funds
    if (parseFloat(amount) > 10000) {
      return HttpResponse.json(
        { 
          success: false, 
          error: 'Insufficient funds. Please try a smaller amount.',
          code: 'INSUFFICIENT_FUNDS'
        },
        { status: 402 }
      )
    }
    
    // Simulate network error for testing
    if (cardNumber.includes('4000000000000119')) {
      return HttpResponse.json(
        { 
          success: false, 
          error: 'Network error. Please try again.',
          code: 'NETWORK_ERROR'
        },
        { status: 500 }
      )
    }
    
    // Successful payment response
    return HttpResponse.json({
      success: true,
      transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      amount: parseFloat(amount),
      currency: 'USD',
      status: 'completed',
      message: 'Payment processed successfully',
      timestamp: new Date().toISOString(),
      receipt: {
        customerName: fullName,
        customerEmail: email,
        maskedCardNumber: `****-****-****-${cardNumber.slice(-4)}`,
        processingFee: parseFloat(amount) * 0.029 + 0.30
      }
    })
  }),

  // Health check endpoint
  http.get('/api/health', () => {
    return HttpResponse.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    })
  }),

  // Get payment methods endpoint
  http.get('/api/payment-methods', () => {
    return HttpResponse.json({
      methods: [
        {
          id: 'card',
          name: 'Credit/Debit Card',
          types: ['visa', 'mastercard', 'amex', 'discover'],
          enabled: true
        },
        {
          id: 'paypal',
          name: 'PayPal',
          enabled: true
        },
        {
          id: 'apple_pay',
          name: 'Apple Pay',
          enabled: true
        },
        {
          id: 'google_pay',
          name: 'Google Pay',
          enabled: true
        }
      ]
    })
  }),

  // Transaction status endpoint
  http.get('/api/transaction/:id', ({ params }) => {
    const { id } = params
    
    return HttpResponse.json({
      transactionId: id,
      status: 'completed',
      amount: 25.00,
      currency: 'USD',
      timestamp: new Date().toISOString(),
      paymentMethod: 'card'
    })
  })
]
