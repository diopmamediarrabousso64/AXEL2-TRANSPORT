import '@testing-library/jest-dom'

// Mock Redis/Cache globally to avoid ECONNREFUSED in API tests
jest.mock('@/lib/cache', () => ({
    getCache: jest.fn().mockResolvedValue(null),
    setCache: jest.fn().mockResolvedValue(undefined),
    deleteCache: jest.fn().mockResolvedValue(undefined),
    deleteCachePattern: jest.fn().mockResolvedValue(undefined),
    redis: {
        on: jest.fn(),
        get: jest.fn(),
        set: jest.fn(),
        del: jest.fn(),
        keys: jest.fn().mockResolvedValue([]),
    }
}))
// Mock Prisma/DB globally
jest.mock('@/lib/db', () => ({
    db: {
        ride: {
            findMany: jest.fn().mockResolvedValue([]),
            findUnique: jest.fn().mockResolvedValue(null),
            findFirst: jest.fn().mockResolvedValue(null),
            count: jest.fn().mockResolvedValue(0),
            create: jest.fn().mockResolvedValue({ id: 'mock-id' }),
            update: jest.fn().mockResolvedValue({ id: 'mock-id' }),
        },
        user: {
            findFirst: jest.fn().mockResolvedValue(null),
            findUnique: jest.fn().mockResolvedValue(null),
            findMany: jest.fn().mockResolvedValue([]),
            count: jest.fn().mockResolvedValue(0),
            create: jest.fn().mockResolvedValue({ id: 'mock-user-id' }),
            update: jest.fn().mockResolvedValue({ id: 'mock-user-id' }),
        },
        client: {
            findFirst: jest.fn().mockResolvedValue(null),
            findUnique: jest.fn().mockResolvedValue(null),
            findMany: jest.fn().mockResolvedValue([]),
            count: jest.fn().mockResolvedValue(0),
            update: jest.fn().mockResolvedValue({ id: 'mock-client-id' }),
        },
        driver: {
            findFirst: jest.fn().mockResolvedValue(null),
            findUnique: jest.fn().mockResolvedValue(null),
            findMany: jest.fn().mockResolvedValue([]),
            count: jest.fn().mockResolvedValue(0),
            update: jest.fn().mockResolvedValue({ id: 'mock-driver-id' }),
        },
        systemHealth: {
            findFirst: jest.fn().mockResolvedValue({ overallScore: 100, lastUpdatedAt: new Date() }),
            create: jest.fn().mockResolvedValue({ id: 'mock-health-id' }),
        },
        payment: {
            create: jest.fn().mockResolvedValue({ id: 'mock-payment-id' }),
            update: jest.fn().mockResolvedValue({ id: 'mock-payment-id' }),
            findUnique: jest.fn().mockResolvedValue(null),
            findMany: jest.fn().mockResolvedValue([]),
            count: jest.fn().mockResolvedValue(0),
        },
        weatherData: {
            findFirst: jest.fn().mockResolvedValue(null),
            create: jest.fn().mockResolvedValue({ id: 'mock-weather-id' }),
        },
        loyaltyPoints: {
            create: jest.fn().mockResolvedValue({ id: 'mock-loyalty-id' }),
            findMany: jest.fn().mockResolvedValue([]),
        },
        auditLog: {
            create: jest.fn().mockResolvedValue({ id: 'mock-log-id' }),
        },
        treasury: {
            findFirst: jest.fn().mockResolvedValue({ balance: 0 }),
            update: jest.fn().mockResolvedValue({ id: 'mock-treasury-id' }),
        },
        dailyStats: {
            findMany: jest.fn().mockResolvedValue([]),
            findFirst: jest.fn().mockResolvedValue(null),
            create: jest.fn().mockResolvedValue({ id: 'mock-stats-id' }),
            update: jest.fn().mockResolvedValue({ id: 'mock-stats-id' }),
        },
        notification: {
            create: jest.fn().mockResolvedValue({ id: 'mock-notification-id' }),
            findMany: jest.fn().mockResolvedValue([]),
            update: jest.fn().mockResolvedValue({ id: 'mock-notification-id' }),
        },
        promotion: {
            findMany: jest.fn().mockResolvedValue([]),
            findUnique: jest.fn().mockResolvedValue(null),
            create: jest.fn().mockResolvedValue({ id: 'mock-promotion-id' }),
        },
        payout: {
            count: jest.fn().mockResolvedValue(0),
            findMany: jest.fn().mockResolvedValue([]),
        },
        gLMAuditReport: {
            findMany: jest.fn().mockResolvedValue([]),
            create: jest.fn().mockResolvedValue({ id: 'mock-audit-id' }),
        },
        demandZone: {
            findMany: jest.fn().mockResolvedValue([]),
        },
        securityAlert: {
            findMany: jest.fn().mockResolvedValue([]),
            count: jest.fn().mockResolvedValue(0),
            create: jest.fn().mockResolvedValue({ id: 'mock-alert-id' }),
        },
        pricingHistory: {
            create: jest.fn().mockResolvedValue({ id: 'mock-pricing-id' }),
            findMany: jest.fn().mockResolvedValue([]),
        }
    }
}))


