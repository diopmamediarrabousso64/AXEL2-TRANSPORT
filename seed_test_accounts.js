import { db } from './src/lib/db.js';

async function seedTestAccounts() {
  console.log('=== Création des comptes de test AXEL ===\n');

  try {
    // Comptes Client
    const testClients = [
      {
        name: 'Fatou Diop',
        email: 'client.test.1@axel.sn',
        phone: '+221 77 111 22 33',
        password: 'test123',
      },
      {
        name: 'Moussa Sene',
        email: 'client.test.2@axel.sn',
        phone: '+221 77 222 33 44',
        password: 'test123',
      },
      {
        name: 'Awa Ndiaye',
        email: 'client.test.3@axel.sn',
        phone: '+221 78 111 22 33',
        password: 'test123',
      },
    ];

    console.log('Création des comptes clients...');
    for (const client of testClients) {
      try {
        const user = await db.user.create({
          data: {
            email: client.email,
            passwordHash: client.password,
            name: client.name,
            phone: client.phone,
            role: 'CLIENT',
          },
        });

        await db.client.create({
          data: {
            userId: user.id,
            defaultAddress: 'Dakar, Sénégal',
            loyaltyPoints: 100,
            totalRides: 5,
            totalSpent: 25000,
          },
        });

        console.log(`✓ Client créé: ${client.name} (${client.email})`);
      } catch (error) {
        if (error.code === 'P2002') {
          console.log(`⊘ Client existe déjà: ${client.email}`);
        } else {
          throw error;
        }
      }
    }

    // Comptes Chauffeur VTC
    const testVTCDrivers = [
      {
        name: 'Babacar Fall',
        email: 'driver.vtc.1@axel.sn',
        phone: '+221 77 333 44 55',
        password: 'test123',
        vehicleType: 'VTC_AXEL',
        licensePlate: 'DK 4567 AB',
        vehicleModel: 'Toyota Corolla',
        vehicleColor: 'Blanc',
      },
      {
        name: 'Cheikh Diagne',
        email: 'driver.vtc.2@axel.sn',
        phone: '+221 77 444 55 66',
        password: 'test123',
        vehicleType: 'VTC_AXEL',
        licensePlate: 'DK 5678 CD',
        vehicleModel: 'Toyota Camry',
        vehicleColor: 'Noir',
      },
      {
        name: 'Mamadou Ba',
        email: 'driver.vtc.3@axel.sn',
        phone: '+221 78 333 44 55',
        password: 'test123',
        vehicleType: 'VTC_AXEL',
        licensePlate: 'DK 6789 EF',
        vehicleModel: 'Hyundai Accent',
        vehicleColor: 'Gris',
      },
    ];

    console.log('\nCréation des comptes chauffeurs VTC...');
    for (const driver of testVTCDrivers) {
      try {
        const user = await db.user.create({
          data: {
            email: driver.email,
            passwordHash: driver.password,
            name: driver.name,
            phone: driver.phone,
            role: 'DRIVER',
          },
        });

        await db.driver.create({
          data: {
            userId: user.id,
            vehicleType: driver.vehicleType,
            licensePlate: driver.licensePlate,
            vehicleModel: driver.vehicleModel,
            vehicleColor: driver.vehicleColor,
            status: 'OFFLINE',
            rating: 4.5,
            totalRides: 20,
            earnings: 150000,
            availableBalance: 100000,
            pendingBalance: 50000,
          },
        });

        console.log(`✓ Chauffeur VTC créé: ${driver.name} (${driver.email})`);
      } catch (error) {
        if (error.code === 'P2002') {
          console.log(`⊘ Chauffeur existe déjà: ${driver.email}`);
        } else {
          throw error;
        }
      }
    }

    // Comptes Chauffeur Taxi
    const testTaxiDrivers = [
      {
        name: 'Ousmane Ndiaye',
        email: 'driver.taxi.1@axel.sn',
        phone: '+221 77 555 66 77',
        password: 'test123',
        vehicleType: 'TAXI_JAUNE',
        licensePlate: 'DK 7890 GH',
        vehicleModel: 'Toyota Noah',
        vehicleColor: 'Jaune',
      },
      {
        name: 'Ibrahima Sarr',
        email: 'driver.taxi.2@axel.sn',
        phone: '+221 77 666 77 88',
        password: 'test123',
        vehicleType: 'TAXI_JAUNE',
        licensePlate: 'DK 8901 IJ',
        vehicleModel: 'Toyota Hiace',
        vehicleColor: 'Jaune',
      },
    ];

    console.log('\nCréation des comptes chauffeurs Taxi...');
    for (const driver of testTaxiDrivers) {
      try {
        const user = await db.user.create({
          data: {
            email: driver.email,
            passwordHash: driver.password,
            name: driver.name,
            phone: driver.phone,
            role: 'DRIVER',
          },
        });

        await db.driver.create({
          data: {
            userId: user.id,
            vehicleType: driver.vehicleType,
            licensePlate: driver.licensePlate,
            vehicleModel: driver.vehicleModel,
            vehicleColor: driver.vehicleColor,
            status: 'OFFLINE',
            rating: 4.8,
            totalRides: 30,
            earnings: 200000,
            availableBalance: 150000,
            pendingBalance: 50000,
          },
        });

        console.log(`✓ Chauffeur Taxi créé: ${driver.name} (${driver.email})`);
      } catch (error) {
        if (error.code === 'P2002') {
          console.log(`⊘ Chauffeur existe déjà: ${driver.email}`);
        } else {
          throw error;
        }
      }
    }

    console.log('\n=== Comptes de test créés avec succès ===\n');
    console.log('=== Identifiants de connexion ===\n');

    console.log('👤 CLIENTS');
    console.log('Email: client.test.1@axel.sn | Mot de passe: test123');
    console.log('Email: client.test.2@axel.sn | Mot de passe: test123');
    console.log('Email: client.test.3@axel.sn | Mot de passe: test123');

    console.log('\n🚗 CHAUFFEURS VTC');
    console.log('Email: driver.vtc.1@axel.sn | Mot de passe: test123');
    console.log('Email: driver.vtc.2@axel.sn | Mot de passe: test123');
    console.log('Email: driver.vtc.3@axel.sn | Mot de passe: test123');

    console.log('\n🚕 CHAUFFEURS TAXI');
    console.log('Email: driver.taxi.1@axel.sn | Mot de passe: test123');
    console.log('Email: driver.taxi.2@axel.sn | Mot de passe: test123');

    console.log('\n✅ Les comptes sont prêts à être utilisés !\n');

  } catch (error) {
    console.error('Erreur lors de la création des comptes de test:', error);
    process.exit(1);
  }
}

seedTestAccounts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Erreur:', error);
    process.exit(1);
  });
