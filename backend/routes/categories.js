const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const { type } = req.query;
  let query = 'SELECT * FROM categories ORDER BY sort_order ASC';
  let params = [];
  
  if (type) {
    query = 'SELECT * FROM categories WHERE type = ? ORDER BY sort_order ASC';
    params.push(type);
  }
  
  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

router.get('/tree', (req, res) => {
  const { type } = req.query;
  let query = 'SELECT * FROM categories WHERE status = "active"';
  let params = [];
  
  if (type) {
    query += ' AND type = ?';
    params.push(type);
  }
  
  query += ' ORDER BY sort_order ASC';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    const map = new Map();
    const roots = [];
    
    rows.forEach(row => {
      map.set(row.id, { ...row, children: [] });
    });
    
    rows.forEach(row => {
      const node = map.get(row.id);
      if (row.parent_id && map.has(row.parent_id)) {
        map.get(row.parent_id).children.push(node);
      } else {
        roots.push(node);
      }
    });
    
    res.json(roots);
  });
});

router.get('/:id', (req, res) => {
  db.get('SELECT * FROM categories WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(row);
  });
});

router.post('/', (req, res) => {
  const { name, parent_id = 0, type, sort_order = 0 } = req.body;
  
  db.run(
    'INSERT INTO categories (name, parent_id, type, sort_order) VALUES (?, ?, ?, ?)',
    [name, parent_id, type, sort_order],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: '分类创建成功' });
    }
  );
});

router.put('/:id', (req, res) => {
  const { name, parent_id, sort_order } = req.body;
  
  db.run(
    'UPDATE categories SET name = ?, parent_id = ?, sort_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [name, parent_id, sort_order, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: '分类更新成功' });
    }
  );
});

router.put('/:id/disable', (req, res) => {
  db.run('UPDATE categories SET status = ? WHERE id = ?', ['disabled', req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '分类已禁用' });
  });
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM categories WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '分类已删除' });
  });
});

module.exports = router;