/** @jest-environment node */
import { POST } from './route'
import { NextRequest } from 'next/server'

describe('POST /api/agents/loyalty-creator', () => {
  it('should analyze client', async () => {
    const request = new NextRequest('http://localhost:3000/api/agents/loyalty-creator', {
      method: 'POST',
      body: JSON.stringify({
        action: 'analyze',
        clientId: 'test-client-id'
      })
    })

    const response = await POST(request)
    expect([200, 404]).toContain(response.status)
  })

  it('should add loyalty points', async () => {
    const request = new NextRequest('http://localhost:3000/api/agents/loyalty-creator', {
      method: 'POST',
      body: JSON.stringify({
        action: 'add-loyalty-points',
        clientId: 'test-client-id',
        points: 100,
        reason: 'Test'
      })
    })

    const response = await POST(request)
    expect([200, 404]).toContain(response.status)
  })
})
