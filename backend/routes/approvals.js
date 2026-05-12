const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const { status = 'all' } = req.query;
  let query = `
    SELECT a.*, s.name as supplier_name, s.contact_name, s.phone 
    FROM approvals a 
    LEFT JOIN suppliers s ON a.supplier_id = s.id
  `;
  let params = [];
  
  if (status !== 'all') {
    query += ' WHERE a.status = ?';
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
  db.get(
    'SELECT a.*, s.name as supplier_name FROM approvals a LEFT JOIN suppliers s ON a.supplier_id = s.id WHERE a.id = ?',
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
  const { supplier_id } = req.body;
  
  db.run(
    'INSERT INTO approvals (supplier_id) VALUES (?)',
    [supplier_id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: '入驻申请已提交' });
    }
  );
});

router.put('/:id/approve', (req, res) => {
  const { reviewer } = req.body;
  
  db.run(
    'UPDATE approvals SET status = ?, reviewer = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ?',
    ['approved', reviewer, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: '审核通过' });
    }
  );
});

router.put('/:id/reject', (req, res) => {
  const { reviewer, reject_reason } = req.body;
  
  db.run(
    'UPDATE approvals SET status = ?, reviewer = ?, reject_reason = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ?',
    ['rejected', reviewer, reject_reason, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: '审核已驳回' });
    }
  );
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM approvals WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '申请已删除' });
  });
});

module.exports = router;