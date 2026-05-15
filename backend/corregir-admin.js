const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function corregir() {
  await prisma.usuario.update({
    where: { id: 1 },
    data: { rol: 'admin' }
  });
  console.log('✅ Usuario admin actualizado a rol: admin');
}

corregir()
  .catch(console.error)
  .finally(() => prisma.$disconnect());