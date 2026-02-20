import { POST } from './route'
import { NextRequest } from 'next/server'

describe('POST /api/agents/skywatch', () => {
  it('should return weather data', async () => {
    const request = new NextRequest('http://localhost:3000/api/agents/skywatch', {
      method: 'POST',
      body: JSON.stringify({
        location: 'Dakar'
      })
    })
    
    const response = await POST(request)
    const data = await response.json()
    
    expect(response.status).toBe(200)
    expect(data).toHaveProperty('weather')
  })
})
