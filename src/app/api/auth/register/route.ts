import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { hash } from 'bcryptjs';
import { registerSchema } from '@/lib/validations/auth';
import { VehicleType } from '@prisma/client';
import { ApiError, handleApiError, successResponse } from '@/lib/api-error';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validation Zod
    const result = registerSchema.safeParse(body);
    if (!result.success) {
      throw new ApiError('Données invalides', 400, result.error.flatten());
    }

    const { email, password, name, phone, role, vehicleType, vehiclePlate, vehicleModel } = result.data;

    // Vérifier si l'email existe déjà
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ApiError('Cet email est déjà utilisé', 409);
    }

    // Hasher le mot de passe
    const hashedPassword = await hash(password, 12);

    // Créer l'utilisateur
    const user = await db.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        role,
        name,
        phone: phone || null,
        status: 'ACTIVE',
      },
    });

    // Si c'est un chauffeur, créer le profil chauffeur
    if (role === 'DRIVER') {
      const prismaVehicleType: VehicleType = vehicleType === 'VTC' ? 'VTC_AXEL' : 'TAXI_JAUNE';

      await db.driver.create({
        data: {
          userId: user.id,
          vehicleType: prismaVehicleType,
          licensePlate: vehiclePlate!,
          vehicleModel: vehicleModel!,
          vehicleColor: 'Noir',
          status: 'OFFLINE',
          rating: 5.0,
          totalRides: 0,
          earnings: 0,
          availableBalance: 0,
          pendingBalance: 0,
          documentsVerified: false
        },
      });
    }

    // Si c'est un client, créer le profil client
    if (role === 'CLIENT') {
      await db.client.create({
        data: {
          userId: user.id,
          defaultAddress: '',
          loyaltyPoints: 0,
          totalRides: 0,
          totalSpent: 0,
        },
      });
    }

    // Log de sécurité
    await db.auditLog.create({
      data: {
        userId: user.id,
        action: "REGISTER",
        resource: "Auth",
        details: `New user registration: ${role}`,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      }
    });

    return successResponse({
      message: 'Compte créé avec succès. Veuillez vous connecter.',
      userId: user.id
    }, 201);

  } catch (error) {
    return handleApiError(error);
  }
}

