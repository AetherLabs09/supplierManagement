const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const { status = 'all' } = req.query;
  let query = 'SELECT * FROM suppliers';
  let params = [];
  
  if (status !== 'all') {
    query += ' WHERE status = ?';
    params.push(status);
  }
  
  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

router.get('/:id', (req, res) => {
  db.get('SELECT * FROM suppliers WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(row);
  });
});

router.post('/', (req, res) => {
  const { name, contact_name, phone, email, address, legal_person, established_date, main_categories } = req.body;
  
  db.run(
    'INSERT INTO suppliers (name, contact_name, phone, email, address, legal_person, established_date, main_categories) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [name, contact_name, phone, email, address, legal_person, established_date, main_categories],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: '供应商创建成功' });
    }
  );
});

router.put('/:id', (req, res) => {
  const { name, contact_name, phone, email, address, legal_person, established_date, main_categories } = req.body;
  
  db.run(
    'UPDATE suppliers SET name = ?, contact_name = ?, phone = ?, email = ?, address = ?, legal_person = ?, established_date = ?, main_categories = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [name, contact_name, phone, email, address, legal_person, established_date, main_categories, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: '供应商更新成功' });
    }
  );
});

router.put('/:id/archive', (req, res) => {
  db.run('UPDATE suppliers SET status = ? WHERE id = ?', ['archived', req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '供应商已归档' });
  });
});

router.put('/:id/deactivate', (req, res) => {
  db.run('UPDATE suppliers SET status = ? WHERE id = ?', ['inactive', req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '供应商已停用' });
  });
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM suppliers WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '供应商已删除' });
  });
});

module.exports = router;