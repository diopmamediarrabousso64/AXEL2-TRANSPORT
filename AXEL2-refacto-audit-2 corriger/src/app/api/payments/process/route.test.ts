/** @jest-environment node */
import { POST } from './route'
import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'

jest.mock('next-auth', () => ({
    getServerSession: jest.fn(),
}))

jest.mock('@/lib/db', () => ({
    db: {
        ride: {
            findUnique: jest.fn(),
            update: jest.fn(),
        },
        payment: {
            create: jest.fn(),
        },
        auditLog: {
            create: jest.fn(),
        },
        securityAlert: {
            create: jest.fn(),
        },
    },
}))

describe('Payments API', () => {
    const mockSession = { user: { id: 'u1', role: 'CLIENT', clientId: 'c1' } }

    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('returns 401 if not authenticated', async () => {
        ; (getServerSession as jest.Mock).mockResolvedValue(null)
        const req = new Request('http://localhost:3000/api/payments/process', { method: 'POST' })
        const response = await POST(req as any)
        expect(response.status).toBe(401)
    })

    it('processes payment for valid ride', async () => {
        ; (getServerSession as jest.Mock).mockResolvedValue(mockSession)
            ; (db.ride.findUnique as jest.Mock).mockResolvedValue({
                id: 'r1',
                clientId: 'c1',
                finalPrice: 5000,
                paymentStatus: 'PENDING',
                greenTCommission: 600,
                driverId: 'd1'
            })
            ; (db.ride.update as jest.Mock).mockResolvedValue({ id: 'r1', paymentStatus: 'COMPLETED' })

        const req = new Request('http://localhost:3000/api/payments/process', {
            method: 'POST',
            body: JSON.stringify({
                rideId: 'r1',
                paymentMethod: 'WAVE',
                paymentDetails: { phone: '771234567' }
            })
        })

        const response = await POST(req as any)
        const data = await response.json()

        expect(response.status).toBe(200)
        expect(data.message).toBe('Paiement traité avec succès')
        expect(db.payment.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                amount: 5000,
                method: 'WAVE'
            })
        }))
    })

    it('returns 403 if client tries to pay for someone else ride', async () => {
        ; (getServerSession as jest.Mock).mockResolvedValue(mockSession)
            ; (db.ride.findUnique as jest.Mock).mockResolvedValue({
                id: 'r1',
                clientId: 'other-client-id',
                paymentStatus: 'PENDING'
            })

        const req = new Request('http://localhost:3000/api/payments/process', {
            method: 'POST',
            body: JSON.stringify({
                rideId: 'r1',
                paymentMethod: 'WAVE'
            })
        })

        const response = await POST(req as any)
        expect(response.status).toBe(403)
    })
})
