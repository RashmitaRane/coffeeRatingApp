const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize SQLite Database
const db = new sqlite3.Database(':memory:');

db.serialize(() => {
  db.run(`CREATE TABLE items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    roast TEXT,
    votes INTEGER DEFAULT 0
  )`);

  // Seed initial data
  const insert = db.prepare('INSERT INTO items (name, roast, votes) VALUES (?, ?, ?)');
  insert.run('Ethiopian Yirgacheffe', 'Light Roast', 15);
  insert.run('Colombian Supremo', 'Medium Roast', 12);
  insert.run('Espresso Blend', 'Dark Roast', 8);
  insert.finalize();
});

// GET: Fetch all items
app.get('/api/items', (req, res) => {
  db.all('SELECT * FROM items ORDER BY id ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// POST: Add new item
app.post('/api/items', (req, res) => {
  const { name, roast } = req.body;
  db.run('INSERT INTO items (name, roast, votes) VALUES (?, ?, 0)', [name, roast], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, name, roast, votes: 0 });
  });
});

// POST: Increment vote
app.post('/api/items/:id/vote', (req, res) => {
  const id = req.params.id;
  db.run('UPDATE items SET votes = votes + 1 WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// POST: Decrement vote
app.post('/api/items/:id/downvote', (req, res) => {
  const id = req.params.id;
  db.run('UPDATE items SET votes = MAX(0, votes - 1) WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// DELETE: Remove item
app.delete('/api/items/:id', (req, res) => {
  const id = req.params.id;
  db.run('DELETE FROM items WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.listen(port, () => {
  console.log(`App running at http://localhost:${port}`);
});