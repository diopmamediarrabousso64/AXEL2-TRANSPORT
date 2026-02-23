import { GET } from './route'

describe('GET /api/admin/dashboard', () => {
  it('should return dashboard data', async () => {
    const response = await GET()
    const data = await response.json()
    
    expect(response.status).toBe(200)
    expect(data).toHaveProperty('systemHealth')
    expect(data).toHaveProperty('todayStats')
    expect(data).toHaveProperty('treasury')
  })
})
