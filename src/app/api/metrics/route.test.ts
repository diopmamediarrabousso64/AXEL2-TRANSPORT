import { GET } from './route'
import { NextRequest } from 'next/server'

describe('GET /api/metrics', () => {
  it('should return metrics', async () => {
    const request = new NextRequest('http://localhost:3000/api/metrics')
    const response = await GET(request)
    
    expect(response.status).toBe(200)
  })
})
