const express = require('express');
const router = express.Router();
const prisma = require('../prisma');

router.get('/', async (req, res) => {
  const { desde, hasta, metodoPago } = req.query;
  const where = {};
  
  if (desde || hasta) {
    where.fecha = {};
    if (desde) where.fecha.gte = new Date(desde);
    if (hasta) where.fecha.lte = new Date(hasta);
  }
  if (metodoPago) where.metodoPago = metodoPago;

  const ventas = await prisma.venta.findMany({
    where,
    include: { items: { include: { producto: true } } },
    orderBy: { fecha: 'desc' }
  });
  res.json(ventas);
});

router.post('/', async (req, res) => {
  const { items, cliente, metodoPago, descuento } = req.body;
  
  const venta = await prisma.$transaction(async (tx) => {
    let total = 0;
    
    for (const item of items) {
      const producto = await tx.producto.update({
        where: { id: item.productoId },
        data: { stockActual: { decrement: item.cantidad } }
      });
      
      if (producto.stockActual < 0) {
        throw new Error(`Stock insuficiente para: ${producto.nombre}`);
      }
      
      total += item.cantidad * item.precioUnitario;
    }
    
    return await tx.venta.create({
      data: {
        subtotal: total,
        total: total - (descuento || 0),
        descuento: descuento || 0,
        metodoPago,
        cliente,
        items: {
          create: items.map(item => ({
            cantidad: item.cantidad,
            precioUnitario: item.precioUnitario,
            subtotal: item.cantidad * item.precioUnitario,
            productoId: item.productoId
          }))
        }
      },
      include: { items: { include: { producto: true } } }
    });
  });
  
  res.json(venta);
});

router.get('/resumen', async (req, res) => {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  
  const [ventasHoy, productosBajoStock, productosMasVendidos, totalStock] = await Promise.all([
    prisma.venta.aggregate({
      where: { fecha: { gte: hoy } },
      _sum: { total: true },
      _count: true
    }),
    prisma.producto.findMany({
      where: { stockActual: { lte: prisma.producto.fields.stockMinimo } },
      take: 10
    }),
    prisma.ventaItem.groupBy({
      by: ['productoId'],
      _sum: { cantidad: true },
      orderBy: { _sum: { cantidad: 'desc' } },
      take: 5
    }),
    prisma.producto.aggregate({
      _sum: { stockActual: true }
    })
  ]);
  
  res.json({
    ventasHoy: ventasHoy._sum.total || 0,
    cantidadVentasHoy: ventasHoy._count,
    productosBajoStock,
    totalStock: totalStock._sum.stockActual || 0
  });
});

module.exports = router;