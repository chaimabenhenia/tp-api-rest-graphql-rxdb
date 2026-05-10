'use strict';
const { Router } = require('express');
const userService = require('../services/userService');

const router = Router();

router.get('/', async (_req, res) => {
  res.json(await userService.getAll());
});

router.get('/:id', async (req, res) => {
  const user = await userService.getById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
  res.json(user);
});

router.post('/', async (req, res) => {
  try {
    res.status(201).json(await userService.create(req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const user = await userService.update({ id: req.params.id, ...req.body });
    if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const deleted = await userService.remove(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Utilisateur non trouvé' });
  res.json({ message: 'success' });
});

module.exports = router;
