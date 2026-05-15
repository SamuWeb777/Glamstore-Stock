const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Creando datos de prueba...');

  // Categorías
  const categorias = [
    { nombre: 'Uñas', descripcion: 'Productos para uñas esculpidas y decoración' },
    { nombre: 'Maquillaje', descripcion: 'Maquillaje facial y labial' },
    { nombre: 'Cuidado facial', descripcion: 'Cremas, sérums y tratamientos' },
    { nombre: 'Cabello', descripcion: 'Tinturas, tratamientos y accesorios' },
    { nombre: 'Accesorios', descripcion: 'Pinzas, cepillos y herramientas' },
  ];

  for (const cat of categorias) {
    await prisma.categoria.upsert({
      where: { nombre: cat.nombre },
      update: {},
      create: cat,
    });
  }
  console.log('✅ Categorías creadas');

  // Productos
  const productos = [
    { nombre: 'Esmalte gel UV', descripcion: 'Esmalte semipermanente UV', precioCosto: 800, precioVenta: 1500, stockActual: 25, stockMinimo: 5, categoria: 'Uñas' },
    { nombre: 'Esmalte tradicional', descripcion: 'Esmalte para uñas regular', precioCosto: 300, precioVenta: 600, stockActual: 30, stockMinimo: 10, categoria: 'Uñas' },
    { nombre: 'Monómero líquido', descripcion: 'Líquido para uñas acrílicas', precioCosto: 1200, precioVenta: 2200, stockActual: 15, stockMinimo: 5, categoria: 'Uñas' },
    { nombre: 'Polvo acrílico', descripcion: 'Polvo para uñas esculpidas', precioCosto: 900, precioVenta: 1800, stockActual: 8, stockMinimo: 5, categoria: 'Uñas' },
    { nombre: 'Lima profesional', descripcion: 'Lima de grano medio', precioCosto: 200, precioVenta: 450, stockActual: 20, stockMinimo: 5, categoria: 'Uñas' },
    { nombre: 'Base nail prep', descripcion: 'Preparador de uñas', precioCosto: 500, precioVenta: 900, stockActual: 12, stockMinimo: 3, categoria: 'Uñas' },
    { nombre: 'Rubor compacto', descripcion: 'Rubor en pasta', precioCosto: 600, precioVenta: 1200, stockActual: 18, stockMinimo: 5, categoria: 'Maquillaje' },
    { nombre: 'Labial matte', descripcion: 'Labial de larga duración', precioCosto: 400, precioVenta: 800, stockActual: 35, stockMinimo: 10, categoria: 'Maquillaje' },
    { nombre: 'Base líquida', descripcion: 'Base de cobertura media', precioCosto: 900, precioVenta: 1800, stockActual: 10, stockMinimo: 5, categoria: 'Maquillaje' },
    { nombre: 'Máscara de pestañas', descripcion: 'Rímel volumen', precioCosto: 500, precioVenta: 950, stockActual: 22, stockMinimo: 5, categoria: 'Maquillaje' },
    { nombre: 'Corrector facial', descripcion: 'Corrector líquidos', precioCosto: 550, precioVenta: 1100, stockActual: 3, stockMinimo: 5, categoria: 'Maquillaje' },
    { nombre: 'Paleta de sombras', descripcion: 'Paleta 12 colores', precioCosto: 1200, precioVenta: 2500, stockActual: 8, stockMinimo: 3, categoria: 'Maquillaje' },
    { nombre: 'Serum vitamina C', descripcion: 'Sérum antioxidante', precioCosto: 1500, precioVenta: 3200, stockActual: 6, stockMinimo: 3, categoria: 'Cuidado facial' },
    { nombre: 'Crema hidratante', descripcion: 'Crema día/noche', precioCosto: 1000, precioVenta: 2100, stockActual: 14, stockMinimo: 5, categoria: 'Cuidado facial' },
    { nombre: 'Protector solar SPF50', descripcion: 'Protector solar facial', precioCosto: 800, precioVenta: 1600, stockActual: 20, stockMinimo: 8, categoria: 'Cuidado facial' },
    { nombre: 'Tintura pelo', descripcion: 'Tintura permanente', precioCosto: 400, precioVenta: 750, stockActual: 40, stockMinimo: 15, categoria: 'Cabello' },
    { nombre: 'Mascarilla capilar', descripcion: 'Tratamiento intensivo', precioCosto: 600, precioVenta: 1200, stockActual: 16, stockMinimo: 5, categoria: 'Cabello' },
    { nombre: 'Pinza de ceja', descripcion: 'Pinza acero inoxidable', precioCosto: 150, precioVenta: 350, stockActual: 25, stockMinimo: 10, categoria: 'Accesorios' },
    { nombre: 'Espejo manga', descripcion: 'Espejo de mano ovalo', precioCosto: 500, precioVenta: 900, stockActual: 10, stockMinimo: 3, categoria: 'Accesorios' },
    { nombre: 'Set brochas', descripcion: 'Set 10 brochas', precioCosto: 1800, precioVenta: 3500, stockActual: 5, stockMinimo: 2, categoria: 'Accesorios' },
  ];

  const categoriasDb = await prisma.categoria.findMany();
  const catMap = {};
  categoriasDb.forEach(c => catMap[c.nombre] = c.id);

  for (const prod of productos) {
    const { categoria, ...prodData } = prod;
    await prisma.producto.create({
      data: {
        ...prodData,
        categoriaId: catMap[categoria],
      },
    });
  }
  console.log('✅ Productos creados');

  console.log('🎉 Seed completado!');
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());