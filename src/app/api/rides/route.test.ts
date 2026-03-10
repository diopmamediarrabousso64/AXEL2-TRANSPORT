/** @jest-environment node */
import { POST, GET } from './route'
import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'

jest.mock('next-auth', () => ({
    getServerSession: jest.fn(),
}))

jest.mock('@/lib/db', () => ({
    db: {
        ride: {
            findMany: jest.fn(),
            create: jest.fn(),
        },
        user: {
            findFirst: jest.fn(),
        },
        weatherData: {
            findFirst: jest.fn(),
        },
        auditLog: {
            create: jest.fn(),
        },
    },
}))

const mockGetServerSession = jest.mocked(getServerSession)
const mockRideFindMany = jest.mocked(db.ride.findMany)
const mockRideCreate = jest.mocked(db.ride.create)
const mockWeatherDataFindFirst = jest.mocked(db.weatherData.findFirst)

describe('Rides API', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        Object.defineProperty(process.env, 'NODE_ENV', {
            value: 'production',
            configurable: true
        })
    })

    describe('GET /api/rides', () => {
        it('returns 401 if not authenticated', async () => {
            mockGetServerSession.mockResolvedValue(null)
            const req = new Request('http://localhost:3000/api/rides')
            const response = await GET(req as any)
            expect(response.status).toBe(401)
        })

        it('returns rides for authenticated client', async () => {
            const mockSession = {
                user: { id: 'u1', role: 'CLIENT', clientId: 'c1' }
            }
            mockGetServerSession.mockResolvedValue(mockSession as any)
            mockRideFindMany.mockResolvedValue([{ id: 'r1' }] as any)

            const req = new Request('http://localhost:3000/api/rides')
            const response = await GET(req as any)
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.rides).toHaveLength(1)
            expect(db.ride.findMany).toHaveBeenCalledWith(expect.objectContaining({
                where: expect.objectContaining({ clientId: 'c1' })
            }))
        })
    })

    describe('POST /api/rides', () => {
        it('returns 400 for invalid request body', async () => {
            const mockSession = { user: { id: 'u1', role: 'CLIENT', clientId: 'c1' } }
            mockGetServerSession.mockResolvedValue(mockSession as any)

            const req = new Request('http://localhost:3000/api/rides', {
                method: 'POST',
                body: JSON.stringify({ invalid: 'data' })
            })

            const response = await POST(req as any)
            const data = await response.json()

            expect(response.status).toBe(400)
            expect(data.error).toBe('Données invalides')
        })

        it('creates a ride for valid request', async () => {
            const mockSession = { user: { id: 'u1', role: 'CLIENT', clientId: 'c1' } }
            mockGetServerSession.mockResolvedValue(mockSession as any)
            mockWeatherDataFindFirst.mockResolvedValue({ priceImpact: false, condition: 'clear' } as any)
            mockRideCreate.mockResolvedValue({ id: 'new-ride-id' } as any)

            const req = new Request('http://localhost:3000/api/rides', {
                method: 'POST',
                body: JSON.stringify({
                    clientId: 'c1',
                    pickupLat: 14.7167,
                    pickupLng: -17.4677,
                    pickupAddress: 'Plateau',
                    dropoffLat: 14.7267,
                    dropoffLng: -17.4777,
                    dropoffAddress: 'Medina',
                    type: 'VTC_AXEL',
                    paymentMethod: 'WAVE',
                    estimatedDuration: 15
                })
            })

            const response = await POST(req as any)
            const data = await response.json()

            expect(response.status).toBe(201)
            expect(data.ride.id).toBe('new-ride-id')
            expect(db.ride.create).toHaveBeenCalled()
            expect(db.auditLog.create).toHaveBeenCalled()
        })
    })
})
