'use strict';
const deviceService = require('../services/deviceService');

module.exports = {
  device:        ({ id })      => deviceService.getById(id),
  devices:       ()            => deviceService.getAll(),
  devicesByUser: ({ userId })  => deviceService.getByUser(userId),
  addDevice:     (args)        => deviceService.create(args),
  updateDevice:  (args)        => deviceService.update(args),
  deleteDevice:  ({ id })      => deviceService.remove(id)
};
