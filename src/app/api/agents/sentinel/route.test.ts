import { POST } from './route'
import { NextRequest } from 'next/server'

describe('POST /api/agents/sentinel', () => {
  it('should detect fraud', async () => {
    const request = new NextRequest('http://localhost:3000/api/agents/sentinel', {
      method: 'POST',
      body: JSON.stringify({
        rideId: 'test-ride-id'
      })
    })
    
    const response = await POST(request)
    const data = await response.json()
    
    expect(response.status).toBe(200)
    expect(data).toHaveProperty('fraudDetected')
  })
})
