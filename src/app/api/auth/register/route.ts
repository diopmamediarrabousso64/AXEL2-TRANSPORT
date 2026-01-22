import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, phone, role, vehicleType, vehiclePlate, vehicleModel } = body;

    // Validation
    if (!email || !password || !name || !role) {
      return NextResponse.json(
        { success: false, error: 'Tous les champs obligatoires doivent être remplis' },
        { status: 400 }
      );
    }

    if (role !== 'CLIENT' && role !== 'DRIVER') {
      return NextResponse.json(
        { success: false, error: 'Rôle invalide' },
        { status: 400 }
      );
    }

    // Vérifier si l'email existe déjà
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'Cet email est déjà utilisé' },
        { status: 400 }
      );
    }

    // Créer l'utilisateur
    const user = await db.user.create({
      data: {
        email,
        password, // Dans un vrai système, hasher le mot de passe
        role,
        name,
        phone,
      },
    });

    // Si c'est un chauffeur, créer le profil chauffeur
    let driverData = null;
    if (role === 'DRIVER') {
      if (!vehicleType || !vehiclePlate || !vehicleModel) {
        return NextResponse.json(
          { success: false, error: 'Informations véhicule requises pour les chauffeurs' },
          { status: 400 }
        );
      }

      driverData = await db.driver.create({
        data: {
          userId: user.id,
          vehicleType: vehicleType as 'VTC' | 'TAXI',
          vehiclePlate,
          vehicleModel,
          isOnline: false,
          rating: 0,
          totalRides: 0,
          totalEarnings: 0,
        },
      });
    }

    // Si c'est un client, créer le profil client
    let clientData = null;
    if (role === 'CLIENT') {
      clientData = await db.client.create({
        data: {
          userId: user.id,
          phone: phone || '',
          address: '',
        },
      });
    }

    // Générer un token simple (dans un vrai système, utiliser JWT)
    const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
      driver: driverData,
      client: clientData,
      token,
      message: 'Compte créé avec succès',
    });

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la création du compte' },
      { status: 500 }
    );
  }
}
