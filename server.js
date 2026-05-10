'use strict';
const fs      = require('fs');
const path    = require('path');
const express = require('express');
const { buildSchema }   = require('graphql');
const { createHandler } = require('graphql-http/lib/use/express');

const dbPromise    = require('./db');
const userResolver = require('./resolvers/userResolver');
const devResolver  = require('./resolvers/deviceResolver');
const userRoutes   = require('./routes/userRoutes');
const deviceRoutes = require('./routes/deviceRoutes');

const app    = express();
const PORT   = 5000;
const schema = buildSchema(fs.readFileSync(path.join(__dirname, 'schema.gql'), 'utf8'));

app.use(express.json());

app.get('/', (_req, res) => res.json({
  message: 'TP6 REST/GraphQL avec RxDB',
  rest: {
    users:   { list: 'GET /users', one: 'GET /users/:id', create: 'POST /users', update: 'PUT /users/:id', delete: 'DELETE /users/:id' },
    devices: { list: 'GET /devices', one: 'GET /devices/:id', create: 'POST /devices', update: 'PUT /devices/:id', delete: 'DELETE /devices/:id' }
  },
  graphql: 'POST /graphql'
}));

app.all('/graphql', createHandler({ schema, rootValue: { ...userResolver, ...devResolver } }));
app.use('/users',   userRoutes);
app.use('/devices', deviceRoutes);

dbPromise.then(() => {
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
    console.log(`GraphQL disponible sur http://localhost:${PORT}/graphql`);
  });
});
