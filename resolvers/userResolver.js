'use strict';
const userService = require('../services/userService');

module.exports = {
  user:       ({ id })  => userService.getById(id),
  users:      ()        => userService.getAll(),
  addUser:    (args)    => userService.create(args),
  updateUser: (args)    => userService.update(args),
  deleteUser: ({ id })  => userService.remove(id)
};
