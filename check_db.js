import { db } from './src/lib/db.js';

async function checkDatabase() {
  console.log('=== Vérification de la base de données ===\n');

  // Compter les utilisateurs par rôle
  const users = await db.user.groupBy({
    by: ['role'],
    _count: {
      id: true,
    },
  });

  console.log('Utilisants par rôle:');
  users.forEach(u => {
    console.log(`  ${u.role}: ${u._count.id} utilisateur(s)`);
  });

  // Récupérer les derniers clients
  const latestClients = await db.user.findMany({
    where: { role: 'CLIENT' },
    include: { client: true },
    orderBy: { createdAt: 'desc' },
    take: 3,
  });

  console.log('\n=== Derniers clients inscrits ===');
  latestClients.forEach(c => {
    console.log(`Nom: ${c.name}`);
    console.log(`Email: ${c.email}`);
    console.log(`Téléphone: ${c.phone}`);
    console.log(`Client ID: ${c.client?.id}`);
    console.log('---');
  });

  // Récupérer les derniers chauffeurs
  const latestDrivers = await db.user.findMany({
    where: { role: 'DRIVER' },
    include: { driver: true },
    orderBy: { createdAt: 'desc' },
    take: 3,
  });

  console.log('\n=== Derniers chauffeurs inscrits ===');
  latestDrivers.forEach(d => {
    console.log(`Nom: ${d.name}`);
    console.log(`Email: ${d.email}`);
    console.log(`Téléphone: ${d.phone}`);
    console.log(`Type véhicule: ${d.driver?.vehicleType}`);
    console.log(`Plaque: ${d.driver?.licensePlate}`);
    console.log(`Modèle: ${d.driver?.vehicleModel}`);
    console.log(`Status: ${d.driver?.status}`);
    console.log('---');
  });

  console.log('\n=== Vérification terminée ===');
}

checkDatabase()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Erreur:', error);
    process.exit(1);
  });
