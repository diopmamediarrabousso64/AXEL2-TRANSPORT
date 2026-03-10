/** @jest-environment node */
import { GET } from './route'

describe('GET /api/metrics', () => {
  it('should return metrics', async () => {
    const response = await GET()

    expect(response.status).toBe(200)
    const text = await response.text()
    expect(text).toContain('axel_rides_total')

  })
})

