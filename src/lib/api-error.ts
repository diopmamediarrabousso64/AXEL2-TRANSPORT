import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import type { Prisma } from '@prisma/client'
import { logger } from './logger'

// Classe pour erreurs custom
export class ApiError extends Error {
  public statusCode: number

  constructor(statusCode: number, message: string) {
    super(message)
    this.name = 'ApiError'

    // S'assure que le statusCode est valide
    if (typeof statusCode !== 'number' || statusCode < 200 || statusCode > 599) {
      this.statusCode = 500
    } else {
      this.statusCode = statusCode
    }
  }
}

// ✅ Fonction pour renvoyer un succès
export function successResponse(data: any, message = 'Success') {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    return NextResponse.json({ message, ...data }, { status: 200 })
  }
  return NextResponse.json({ message, data }, { status: 200 })
}

// Type guard pour Prisma
function isPrismaError(
  error: unknown
): error is Prisma.PrismaClientKnownRequestError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as any).code === 'string'
  )
}

// Gestion centralisée des erreurs
export function handleApiError(error: unknown) {
  logger.error('API Error:', error)

  // ✅ Gestion des erreurs custom
  if (error instanceof ApiError) {
    const status =
      typeof error.statusCode === 'number' &&
        error.statusCode >= 200 &&
        error.statusCode <= 599
        ? error.statusCode
        : 500
    return NextResponse.json({ error: error.message }, { status })
  }

  // ✅ Gestion des erreurs Zod
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: 'Validation failed', details: error.issues },
      { status: 400 }
    )
  }

  // ✅ Gestion des erreurs Prisma
  if (isPrismaError(error)) {
    switch (error.code) {
      case 'P2002':
        return NextResponse.json(
          { error: 'Resource already exists' },
          { status: 409 }
        )
      case 'P2025':
        return NextResponse.json(
          { error: 'Resource not found' },
          { status: 404 }
        )
      default:
        return NextResponse.json(
          { error: 'Database error' },
          { status: 500 }
        )
    }
  }

  // ✅ Erreur générique
  try {
    return NextResponse.json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  } catch (secondaryError) {
    logger.error('Secondary error in handleApiError:', secondaryError)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}
