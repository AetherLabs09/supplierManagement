const express = require('express');
const router = express.Router();
const db = require('../database');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

router.get('/', (req, res) => {
  const { supplier_id } = req.query;
  let query = 'SELECT * FROM certificates';
  let params = [];
  
  if (supplier_id) {
    query += ' WHERE supplier_id = ?';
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
  db.get('SELECT * FROM certificates WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(row);
  });
});

router.get('/expiring', (req, res) => {
  const days = req.query.days || 30;
  db.all(
    'SELECT c.*, s.name as supplier_name FROM certificates c LEFT JOIN suppliers s ON c.supplier_id = s.id WHERE valid_to IS NOT NULL AND valid_to <= date("now", ?) AND status = "valid"',
    [`+${days} days`],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

router.post('/', upload.single('file'), (req, res) => {
  const { supplier_id, name, valid_from, valid_to } = req.body;
  const file_path = req.file ? '/uploads/' + req.file.filename : null;
  
  db.run(
    'INSERT INTO certificates (supplier_id, name, file_path, valid_from, valid_to) VALUES (?, ?, ?, ?, ?)',
    [supplier_id, name, file_path, valid_from, valid_to],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: '证件上传成功' });
    }
  );
});

router.put('/:id', (req, res) => {
  const { name, valid_from, valid_to } = req.body;
  
  db.run(
    'UPDATE certificates SET name = ?, valid_from = ?, valid_to = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [name, valid_from, valid_to, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: '证件信息更新成功' });
    }
  );
});

router.delete('/:id', (req, res) => {
  db.get('SELECT file_path FROM certificates WHERE id = ?', [req.params.id], (err, row) => {
    if (row && row.file_path) {
      const filePath = path.join(__dirname, '..', row.file_path);
      fs.unlink(filePath, () => {});
    }
    
    db.run('DELETE FROM certificates WHERE id = ?', [req.params.id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: '证件已删除' });
    });
  });
});

module.exports = router;