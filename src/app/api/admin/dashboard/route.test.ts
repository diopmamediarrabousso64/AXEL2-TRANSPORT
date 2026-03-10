/** @jest-environment node */
import { GET } from './route'

describe('GET /api/admin/dashboard', () => {
  it('should return dashboard data', async () => {
    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.data).toHaveProperty('systemHealth')
    expect(data.data.stats).toHaveProperty('todayRides')
    expect(data.data.stats).toHaveProperty('treasury')

  })
})
