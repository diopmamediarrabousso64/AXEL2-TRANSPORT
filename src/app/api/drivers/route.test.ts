/** @jest-environment node */
import { GET } from './route'
import { NextRequest } from 'next/server'

describe('GET /api/drivers', () => {
  it('should return list of drivers', async () => {
    const request = new NextRequest('http://localhost:3000/api/drivers')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(Array.isArray(data.drivers)).toBe(true)
  })

  it('should filter by status', async () => {
    const request = new NextRequest('http://localhost:3000/api/drivers?status=ONLINE')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
  })
})
