const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
    try {
        const count = await prisma.user.count();
        console.log('COUNT:' + count);
        const users = await prisma.user.findMany({ take: 1 });
        console.log('USER:' + JSON.stringify(users));
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}
run();
