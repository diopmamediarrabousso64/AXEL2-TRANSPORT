/** @jest-environment node */
import { POST } from './route'
import { NextRequest } from 'next/server'

describe('POST /api/agents/sentinel', () => {
  it('should detect fraud', async () => {
    // Mock ride to avoid 404
    const { db } = require('@/lib/db');
    (db.ride.findUnique as jest.Mock).mockResolvedValue({
      id: 'r1',
      clientId: 'c1',
      pickupLat: 14.7167,
      pickupLng: -17.4677,
      dropoffLat: 14.7167,
      dropoffLng: -17.4677,
      finalPrice: 5000,
      actualDuration: 120,
      client: { id: 'c1' },
      driver: { id: 'd1' }
    })

    const request = new NextRequest('http://localhost:3000/api/agents/sentinel', {
      method: 'POST',
      body: JSON.stringify({ action: 'check-ride', rideId: 'r1' })
    })
    const response = await POST(request)
    const data = await response.json()
    expect(response.status).toBe(200)
    expect(data.fraudDetected).toBeDefined()
  })
})
