import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { UserRole, UserStatus } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email et mot de passe requis' },
        { status: 400 }
      )
    }

    // Simple hash check for demo (use bcrypt in production)
    const passwordHash = `HASH_${password}`

    const user = await db.user.findUnique({
      where: { email },
      include: {
        client: true,
        driver: true,
      },
    })

    if (!user || user.passwordHash !== passwordHash) {
      return NextResponse.json(
        { error: 'Identifiants invalides' },
        { status: 401 }
      )
    }

    if (user.status === UserStatus.BLOCKED) {
      return NextResponse.json(
        { error: 'Compte bloqué. Contactez le support.' },
        { status: 403 }
      )
    }

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN',
        resource: 'Auth',
        details: `${user.role} logged in successfully`,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    })

    // Return user data without sensitive info
    const { passwordHash: _, ...userData } = user

    return NextResponse.json({
      success: true,
      user: userData,
      message: 'Connexion réussie',
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la connexion' },
      { status: 500 }
    )
  }
}
