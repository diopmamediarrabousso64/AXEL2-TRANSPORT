import { GET } from './route'

describe('GET /api/metrics', () => {
  it('should return metrics', async () => {
    const response = await GET()
    
    expect(response.status).toBe(200)
  })
})
