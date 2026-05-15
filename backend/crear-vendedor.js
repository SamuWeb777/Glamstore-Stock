const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function crearVendedor() {
  const hashedPassword = await bcrypt.hash('vendedor123', 10);
  
  const usuario = await prisma.usuario.create({
    data: {
      email: 'vendedor@glamstock.com',
      password: hashedPassword,
      nombre: 'Juan Vendedor',
      rol: 'vendedor'
    }
  });
  
  console.log('Vendedor creado:', { id: usuario.id, email: usuario.email, rol: usuario.rol });
}

crearVendedor()
  .catch(console.error)
  .finally(() => prisma.$disconnect());