/** @jest-environment node */
import { POST } from './route'
import { NextRequest } from 'next/server'

describe('POST /api/agents/dynamic-pricer', () => {
  it('should calculate dynamic price', async () => {
    const request = new NextRequest('http://localhost:3000/api/agents/dynamic-pricer', {
      method: 'POST',
      body: JSON.stringify({ action: 'calculate-price', distance: 10, duration: 15, weatherSurcharge: 500, zone: 'dakar' })
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.pricing).toBeDefined()

  })
})
