'use strict';
const dbPromise = require('../db');

async function ensureUniqueEmail(users, email, excludedId = null) {
  const existing = await users.findOne({ selector: { email } }).exec();
  if (existing && existing.primary !== excludedId)
    throw new Error('Adresse e-mail déjà utilisée');
}

async function withDevices(userDoc, devices) {
  const u    = userDoc.toJSON();
  const docs = await devices.find({ selector: { userId: u.id } }).exec();
  u.devices  = docs.map(d => d.toJSON());
  return u;
}

async function getAll() {
  const { users, devices } = await dbPromise;
  const docs = await users.find().exec();
  return Promise.all(docs.map(doc => withDevices(doc, devices)));
}

async function getById(id) {
  const { users, devices } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) return null;
  return withDevices(doc, devices);
}

async function create({ name, email, password }) {
  const { users, devices, persistUsers, createId } = await dbPromise;
  await ensureUniqueEmail(users, email);
  const doc = await users.insert({ id: createId(), name, email, password });
  await persistUsers();
  const u   = doc.toJSON();
  u.devices = [];
  return u;
}

async function update({ id, name, email, password }) {
  const { users, devices, persistUsers } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) return null;
  await ensureUniqueEmail(users, email, id);
  const updated = await doc.incrementalPatch({ name, email, password });
  await persistUsers();
  return withDevices(updated, devices);
}

async function remove(id) {
  const { users, devices, persistUsers, persistDevices } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) return false;
  const deviceDocs = await devices.find({ selector: { userId: id } }).exec();
  await Promise.all(deviceDocs.map(d => d.remove()));
  await doc.remove();
  await persistUsers();
  await persistDevices();
  return true;
}

module.exports = { getAll, getById, create, update, remove };
