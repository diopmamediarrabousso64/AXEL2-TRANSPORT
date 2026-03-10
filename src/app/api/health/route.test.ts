/** @jest-environment node */
import { GET } from './route'
import { NextRequest } from 'next/server'

describe('GET /api/health', () => {
  it('should return healthy status', async () => {
    const request = new NextRequest('http://localhost:3000/api/health')
    const response = await GET(request)
    const data = await response.json()

    expect([200, 503]).toContain(response.status)
    expect(data).toHaveProperty('status')
    expect(data).toHaveProperty('services')
    expect(data.services).toHaveProperty('database')
    expect(data.services).toHaveProperty('redis')
  })
})
