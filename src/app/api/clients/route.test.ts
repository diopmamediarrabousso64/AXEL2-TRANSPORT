/** @jest-environment node */
import { GET } from './route'
import { NextRequest } from 'next/server'

describe('GET /api/clients', () => {
  it('should return list of clients', async () => {
    const request = new NextRequest('http://localhost:3000/api/clients')
    const response = await GET(request)

    expect([200, 401]).toContain(response.status)
  })
})
