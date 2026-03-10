/** @jest-environment node */
import { GET } from './route'

describe('GET /api/admin/config', () => {
  it('should return config', async () => {
    const response = await GET()

    expect(response.status).toBe(200)
  })
})
