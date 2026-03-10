/** @jest-environment node */
import { POST } from './route'
import { NextRequest } from 'next/server'

describe('POST /api/agents/glm-audit', () => {
  it('should run audit', async () => {
    const request = new NextRequest('http://localhost:3000/api/agents/glm-audit', {
      method: 'POST',
      body: JSON.stringify({
        action: 'run-audit',
        checkType: 'UI_TEST'

      })
    })

    const response = await POST(request)
    expect(response.status).toBe(200)
    const data = await response.json()
    expect(data.success).toBe(true)
  })
})
