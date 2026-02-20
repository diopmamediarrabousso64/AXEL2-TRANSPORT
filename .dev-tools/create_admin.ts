import { db } from './src/lib/db';

async function createAdmin() {
    const email = 'admin@axel.sn';
    const existing = await db.user.findUnique({ where: { email } });

    if (existing) {
        console.log(`Admin user ${email} already exists: ${existing.id}`);
        return;
    }

    const user = await db.user.create({
        data: {
            email,
            passwordHash: 'admin123',
            name: 'System Admin',
            phone: '+221 70 000 00 00',
            role: 'ADMIN',
        },
    });
    console.log(`Created admin user: ${user.id}`);
}

createAdmin()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
