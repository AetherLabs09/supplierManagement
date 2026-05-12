const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const { supplier_id, level } = req.query;
  let query = 'SELECT r.*, s.name as supplier_name FROM ratings r LEFT JOIN suppliers s ON r.supplier_id = s.id';
  let params = [];
  
  if (supplier_id) {
    query += ' WHERE r.supplier_id = ?';
    params.push(supplier_id);
  } else if (level) {
    query += ' WHERE r.level = ?';
    params.push(level);
  }
  
  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

router.get('/:id', (req, res) => {
  db.get(
    'SELECT r.*, s.name as supplier_name FROM ratings r LEFT JOIN suppliers s ON r.supplier_id = s.id WHERE r.id = ?',
    [req.params.id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(row);
    }
  );
});

router.get('/levels', (req, res) => {
  const levels = [
    { value: 'core', label: '核心供应商' },
    { value: 'high-quality', label: '优质供应商' },
    { value: 'normal', label: '普通供应商' },
    { value: 'alternate', label: '备选供应商' },
    { value: 'eliminated', label: '淘汰供应商' }
  ];
  res.json(levels);
});

router.post('/', (req, res) => {
  const { supplier_id, level } = req.body;
  
  db.run(
    'INSERT INTO ratings (supplier_id, level) VALUES (?, ?)',
    [supplier_id, level],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: '评级成功' });
    }
  );
});

router.put('/:id', (req, res) => {
  const { level } = req.body;
  
  db.run(
    'UPDATE ratings SET level = ?, rating_date = CURRENT_TIMESTAMP WHERE id = ?',
    [level, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: '评级更新成功' });
    }
  );
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM ratings WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '评级记录已删除' });
  });
});

module.exports = router;