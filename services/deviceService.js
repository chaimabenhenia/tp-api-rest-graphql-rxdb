'use strict';
const dbPromise = require('../db');

async function ensureUserExists(users, userId) {
  const doc = await users.findOne(userId).exec();
  if (!doc) throw new Error('Utilisateur introuvable');
}

async function getAll() {
  const { devices } = await dbPromise;
  return (await devices.find().exec()).map(d => d.toJSON());
}

async function getById(id) {
  const { devices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  return doc ? doc.toJSON() : null;
}

async function getByUser(userId) {
  const { devices } = await dbPromise;
  const docs = await devices.find({ selector: { userId } }).exec();
  return docs.map(d => d.toJSON());
}

async function create({ userId, name, type, serialNumber, status }) {
  const { users, devices, persistDevices, createId } = await dbPromise;
  await ensureUserExists(users, userId);
  const doc = await devices.insert({
    id: createId(),
    userId, name, type, serialNumber,
    status: status || 'active'
  });
  await persistDevices();
  return doc.toJSON();
}

async function update({ id, name, type, serialNumber, status }) {
  const { devices, persistDevices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) return null;
  const patch = {};
  if (name         !== undefined) patch.name         = name;
  if (type         !== undefined) patch.type         = type;
  if (serialNumber !== undefined) patch.serialNumber = serialNumber;
  if (status       !== undefined) patch.status       = status;
  const updated = await doc.incrementalPatch(patch);
  await persistDevices();
  return updated.toJSON();
}

async function remove(id) {
  const { devices, persistDevices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) return false;
  await doc.remove();
  await persistDevices();
  return true;
}

module.exports = { getAll, getById, getByUser, create, update, remove };
