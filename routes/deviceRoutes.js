'use strict';
const { Router } = require('express');
const deviceService = require('../services/deviceService');

const router = Router();

router.get('/', async (_req, res) => {
  res.json(await deviceService.getAll());
});

router.get('/:id', async (req, res) => {
  const device = await deviceService.getById(req.params.id);
  if (!device) return res.status(404).json({ error: 'Device non trouvé' });
  res.json(device);
});

router.post('/', async (req, res) => {
  try {
    res.status(201).json(await deviceService.create(req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const device = await deviceService.update({ id: req.params.id, ...req.body });
    if (!device) return res.status(404).json({ error: 'Device non trouvé' });
    res.json(device);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const deleted = await deviceService.remove(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Device non trouvé' });
  res.json({ message: 'success' });
});

module.exports = router;
