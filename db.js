// db.js - simple sqlite wrapper using sqlite3 with async/await helpers
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

let dbPromise = open({
  filename: path.join(__dirname, 'data.sqlite'),
  driver: sqlite3.Database
});

module.exports = {
  async run(sql, params) {
    const db = await dbPromise;
    return db.run(sql, params);
  },
  async all(sql, params) {
    const db = await dbPromise;
    return db.all(sql, params);
  },
  async get(sql, params) {
    const db = await dbPromise;
    return db.get(sql, params);
  }
};
