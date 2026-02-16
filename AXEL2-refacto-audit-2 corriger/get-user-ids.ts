import { db } from './src/lib/db'

async function getUserIds() {
  const clients = await db.client.findMany({
    select: { id: true },
    take: 5,
  })

  const drivers = await db.driver.findMany({
    select: { id: true, userId: true },
    take: 5,
  })

  console.log('Clients:')
  clients.forEach(c => console.log(`  ${c.id}`))

  console.log('\nDrivers:')
  drivers.forEach(d => console.log(`  ${d.id} (userId: ${d.userId})`))
}

getUserIds()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
