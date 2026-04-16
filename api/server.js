const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'MedCare Blockchain API Server',
    status: 'Running',
    endpoints: {
      submitRecord: 'POST /api/records/submit',
      fetchRecords: 'GET /api/records/patient/:patientUid',
      recordHistory: 'GET /api/records/:recordId/history'
    }
  });
});

// Routes
app.use('/api/records', require('./routes/records'));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});