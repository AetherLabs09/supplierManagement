const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/indicators', (req, res) => {
  db.all('SELECT * FROM performance_indicators ORDER BY id ASC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

router.post('/indicators', (req, res) => {
  const { name, weight = 1 } = req.body;
  
  db.run(
    'INSERT INTO performance_indicators (name, weight) VALUES (?, ?)',
    [name, weight],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: '考核指标创建成功' });
    }
  );
});

router.put('/indicators/:id', (req, res) => {
  const { name, weight } = req.body;
  
  db.run(
    'UPDATE performance_indicators SET name = ?, weight = ? WHERE id = ?',
    [name, weight, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: '考核指标更新成功' });
    }
  );
});

router.delete('/indicators/:id', (req, res) => {
  db.run('DELETE FROM performance_indicators WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '考核指标已删除' });
  });
});

router.get('/', (req, res) => {
  const { supplier_id, evaluation_date } = req.query;
  let query = `
    SELECT p.*, s.name as supplier_name, i.name as indicator_name 
    FROM performances p 
    LEFT JOIN suppliers s ON p.supplier_id = s.id 
    LEFT JOIN performance_indicators i ON p.indicator_id = i.id
  `;
  let params = [];
  
  if (supplier_id) {
    query += ' WHERE p.supplier_id = ?';
    params.push(supplier_id);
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
    'SELECT p.*, s.name as supplier_name, i.name as indicator_name FROM performances p LEFT JOIN suppliers s ON p.supplier_id = s.id LEFT JOIN performance_indicators i ON p.indicator_id = i.id WHERE p.id = ?',
    [req.params.id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(row);
    }
  );
});

router.post('/', (req, res) => {
  const { supplier_id, indicator_id, score, evaluation_date } = req.body;
  
  db.run(
    'INSERT INTO performances (supplier_id, indicator_id, score, evaluation_date) VALUES (?, ?, ?, ?)',
    [supplier_id, indicator_id, score, evaluation_date],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: '考核记录创建成功' });
    }
  );
});

router.put('/:id', (req, res) => {
  const { score } = req.body;
  
  db.run(
    'UPDATE performances SET score = ? WHERE id = ?',
    [score, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: '考核记录更新成功' });
    }
  );
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM performances WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '考核记录已删除' });
  });
});

module.exports = router;