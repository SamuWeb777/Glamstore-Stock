const express = require('express');
const router = express.Router();
const prisma = require('../prisma');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', async (req, res) => {
  const categorias = await prisma.categoria.findMany({
    include: { _count: { select: { productos: true } } }
  });
  res.json(categorias);
});

router.post('/', requireAdmin, async (req, res) => {
  const { nombre, descripcion } = req.body;
  try {
    const categoria = await prisma.categoria.create({
      data: { nombre, descripcion }
    });
    res.json(categoria);
  } catch (error) {
    res.status(400).json({ error: 'La categoría ya existe' });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion } = req.body;
  const categoria = await prisma.categoria.update({
    where: { id: parseInt(id) },
    data: { nombre, descripcion }
  });
  res.json(categoria);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  await prisma.categoria.delete({ where: { id: parseInt(id) } });
  res.json({ mensaje: 'Categoría eliminada' });
});

module.exports = router;