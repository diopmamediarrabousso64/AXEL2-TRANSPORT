import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { logger } from './logger'

export class ApiError extends Error {
    constructor(
        public message: string,
        public statusCode: number = 400,
        public details?: any
    ) {
        super(message)
        this.name = 'ApiError'
    }
}

export function handleApiError(error: any) {
    logger.error('[API Error]:', {
        message: error.message,
        stack: error.stack,
        statusCode: error instanceof ApiError ? error.statusCode : 500
    })

    if (error instanceof ApiError) {
        return NextResponse.json(
            { error: error.message, details: error.details },
            { status: error.statusCode }
        )
    }

    if (error instanceof ZodError) {
        return NextResponse.json(
            { error: 'Données invalides', details: error.flatten() },
            { status: 400 }
        )
    }

    return NextResponse.json(
        {
            error: 'Une erreur interne est survenue',
            message: process.env.NODE_ENV === 'development' ? error.message : undefined
        },
        { status: 500 }
    )
}

export function successResponse(data: any, status: number = 200) {
    return NextResponse.json(data, { status })
}
