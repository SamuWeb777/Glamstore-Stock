const express = require('express');
const router = express.Router();
const prisma = require('../prisma');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', async (req, res) => {
  const { search, categoriaId, bajoStock } = req.query;
  const where = {};
  
  if (search) {
    where.OR = [
      { nombre: { contains: search } },
      { sku: { contains: search } }
    ];
  }
  if (categoriaId) where.categoriaId = parseInt(categoriaId);
  if (bajoStock === 'true') where.stockActual = { lte: prisma.producto.fields.stockMinimo };

  const productos = await prisma.producto.findMany({
    where,
    include: { categoria: true },
    orderBy: { nombre: 'asc' }
  });
  res.json(productos);
});

router.get('/:id', async (req, res) => {
  const producto = await prisma.producto.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { categoria: true }
  });
  res.json(producto);
});

router.post('/', requireAdmin, async (req, res) => {
  const { nombre, descripcion, sku, precioCosto, precioVenta, stockActual, stockMinimo, imagenUrl, categoriaId } = req.body;
  const producto = await prisma.producto.create({
    data: { nombre, descripcion, sku, precioCosto, precioVenta, stockActual, stockMinimo, imagenUrl, categoriaId: categoriaId ? parseInt(categoriaId) : null }
  });
  res.json(producto);
});

router.put('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const producto = await prisma.producto.update({
    where: { id: parseInt(id) },
    data: req.body
  });
  res.json(producto);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  await prisma.producto.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ mensaje: 'Producto eliminado' });
});

module.exports = router;