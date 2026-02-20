import { GET } from './route'
import { NextRequest } from 'next/server'

describe('GET /api/admin/config', () => {
  it('should return config', async () => {
    const request = new NextRequest('http://localhost:3000/api/admin/config')
    const response = await GET(request)
    
    expect(response.status).toBe(200)
  })
})
