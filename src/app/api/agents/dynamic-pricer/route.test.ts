import { POST } from './route'
import { NextRequest } from 'next/server'

describe('POST /api/agents/dynamic-pricer', () => {
  it('should calculate dynamic price', async () => {
    const request = new NextRequest('http://localhost:3000/api/agents/dynamic-pricer', {
      method: 'POST',
      body: JSON.stringify({
        distance: 10,
        zone: 'Dakar'
      })
    })
    
    const response = await POST(request)
    const data = await response.json()
    
    expect(response.status).toBe(200)
    expect(data).toHaveProperty('price')
  })
})
