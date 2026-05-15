const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const prisma = require('../prisma');
const { authMiddleware, requireAdmin } = require('../middleware/auth');

router.post('/register', async (req, res) => {
  const { email, password, nombre } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  
  try {
    const usuario = await prisma.usuario.create({
      data: { email, password: hashedPassword, nombre }
    });
    res.json({ mensaje: 'Usuario creado', usuario: { id: usuario.id, email, nombre } });
  } catch (error) {
    res.status(400).json({ error: 'El email ya está registrado' });
  }
});

router.post('/crear-usuario', authMiddleware, requireAdmin, async (req, res) => {
  const { email, password, nombre, rol } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  
  try {
    const usuario = await prisma.usuario.create({
      data: { email, password: hashedPassword, nombre, rol: rol || 'vendedor' }
    });
    res.json({ mensaje: 'Usuario creado', usuario: { id: usuario.id, email, nombre, rol: usuario.rol } });
  } catch (error) {
    res.status(400).json({ error: 'El email ya está registrado' });
  }
});

router.get('/usuarios', authMiddleware, requireAdmin, async (req, res) => {
  const usuarios = await prisma.usuario.findMany({
    select: { id: true, email: true, nombre: true, rol: true, createdAt: true }
  });
  res.json(usuarios);
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  const usuario = await prisma.usuario.findUnique({ where: { email } });
  if (!usuario) return res.status(401).json({ error: 'Credenciales inválidas' });
  
  const valido = await bcrypt.compare(password, usuario.password);
  if (!valido) return res.status(401).json({ error: 'Credenciales inválidas' });
  
  const token = jwt.sign({ id: usuario.id, rol: usuario.rol }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, usuario: { id: usuario.id, email: usuario.email, nombre: usuario.nombre, rol: usuario.rol } });
});

module.exports = router;