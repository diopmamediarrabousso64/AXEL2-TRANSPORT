import { GET } from './route'
import { NextRequest } from 'next/server'

describe('GET /api/admin/dashboard', () => {
  it('should return dashboard data', async () => {
    const request = new NextRequest('http://localhost:3000/api/admin/dashboard')
    const response = await GET(request)
    const data = await response.json()
    
    expect(response.status).toBe(200)
    expect(data).toHaveProperty('systemHealth')
    expect(data).toHaveProperty('todayStats')
    expect(data).toHaveProperty('treasury')
  })
})
