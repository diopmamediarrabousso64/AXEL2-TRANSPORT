import { POST } from './route'
import { NextRequest } from 'next/server'

describe('POST /api/agents/glm-audit', () => {
  it('should run audit', async () => {
    const request = new NextRequest('http://localhost:3000/api/agents/glm-audit', {
      method: 'POST',
      body: JSON.stringify({
        action: 'run-audit'
      })
    })
    
    const response = await POST(request)
    expect(response.status).toBe(200)
  })
})
