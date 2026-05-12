const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const suppliersRouter = require('./routes/suppliers');
const categoriesRouter = require('./routes/categories');
const approvalsRouter = require('./routes/approvals');
const certificatesRouter = require('./routes/certificates');
const ratingsRouter = require('./routes/ratings');
const performancesRouter = require('./routes/performances');

app.use('/api/suppliers', suppliersRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/approvals', approvalsRouter);
app.use('/api/certificates', certificatesRouter);
app.use('/api/ratings', ratingsRouter);
app.use('/api/performances', performancesRouter);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '../frontend/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});