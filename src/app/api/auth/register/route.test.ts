/** @jest-environment node */
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/auth/register/route'
import { db } from '@/lib/db'

// Mock Prisma
jest.mock('@/lib/db', () => ({
    db: {
        user: {
            findUnique: jest.fn(),
            create: jest.fn(),
        },
        client: {
            create: jest.fn(),
        },
        driver: {
            create: jest.fn(),
        },
        auditLog: {
            create: jest.fn(),
        },
    },
}))

describe('Auth Register API', () => {
    it('returns 400 for invalid data (short password)', async () => {
        const req = new Request('http://localhost:3000/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({
                email: 'test@example.com',
                password: '123',
                name: 'Test',
                role: 'CLIENT'
            })
        })

        const response = await POST(req as any)
        const data = await response.json()

        expect(response.status).toBe(400)
        expect(data.error).toBe('Données invalides')
    })

    it('returns 409 if user already exists', async () => {
        ; (db.user.findUnique as jest.Mock).mockResolvedValue({ id: '1' })

        const req = new Request('http://localhost:3000/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({
                email: 'exists@example.com',
                password: 'password123',
                name: 'Test',
                role: 'CLIENT'
            })
        })

        const response = await POST(req as any)
        const data = await response.json()

        expect(response.status).toBe(409)
        expect(data.error).toBe('Cet email est déjà utilisé')
    })
})
