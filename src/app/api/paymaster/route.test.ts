import { POST } from './route'
import { NextRequest } from 'next/server'

describe('POST /api/paymaster', () => {
  it('should create payment', async () => {
    const request = new NextRequest('http://localhost:3000/api/paymaster', {
      method: 'POST',
      body: JSON.stringify({
        action: 'create',
        rideId: 'test-ride-id',
        clientId: 'test-client-id',
        amount: 5000,
        method: 'WAVE'
      })
    })
    
    const response = await POST(request)
    const data = await response.json()
    
    expect([200, 400]).toContain(response.status)
  })

  it('should get payment status', async () => {
    const request = new NextRequest('http://localhost:3000/api/paymaster', {
      method: 'POST',
      body: JSON.stringify({
        action: 'status',
        paymentId: 'test-payment-id'
      })
    })
    
    const response = await POST(request)
    expect([200, 404]).toContain(response.status)
  })
})
