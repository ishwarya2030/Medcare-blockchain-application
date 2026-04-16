const express = require('express');
const router = express.Router();

// Mock database for now (replace with Hyperledger Fabric calls)
const records = [];
const shareLog = [];

// Submit record to blockchain
router.post('/submit', (req, res) => {
  try {
    const {
      patientUid,
      patientName,
      fileName,
      filePath,
      organizationId,
      timestamp,
    } = req.body;

    const recordId = `RECORD_${Date.now()}`;

    const newRecord = {
      recordId,
      patientUid,
      patientName,
      fileName,
      filePath,
      organizationId,
      timestamp,
      status: 'submitted',
      sharedWith: [],
    };

    records.push(newRecord);

    res.json({ success: true, recordId });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Fetch records for patient
router.get('/patient/:patientUid', (req, res) => {
  try {
    const { patientUid } = req.params;

    const patientRecords = records.filter(
      (record) => record.patientUid === patientUid
    );

    res.json(patientRecords);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get record history
router.get('/:recordId/history', (req, res) => {
  try {
    const { recordId } = req.params;

    const history = [
      {
        action: 'Created',
        timestamp: new Date().toISOString(),
        by: 'System',
      },
    ];

    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Share record with organization
router.post('/:recordId/share', (req, res) => {
  try {
    const { recordId } = req.params;
    const { organizationId, permission } = req.body;

    const record = records.find((r) => r.recordId === recordId);

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    record.sharedWith.push({
      organizationId,
      permission,
      sharedAt: new Date().toISOString(),
    });

    shareLog.push({
      recordId,
      organizationId,
      action: 'shared',
      timestamp: new Date().toISOString(),
    });

    res.json({ 
      success: true, 
      message: `Record shared with ${organizationId}`,
      record 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all organizations that can access a record
router.get('/:recordId/shared-with', (req, res) => {
  try {
    const { recordId } = req.params;

    const record = records.find((r) => r.recordId === recordId);

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json({
      recordId,
      sharedWith: record.sharedWith,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Revoke access
router.post('/:recordId/revoke', (req, res) => {
  try {
    const { recordId } = req.params;
    const { organizationId } = req.body;

    const record = records.find((r) => r.recordId === recordId);

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    record.sharedWith = record.sharedWith.filter(
      (share) => share.organizationId !== organizationId
    );

    shareLog.push({
      recordId,
      organizationId,
      action: 'revoked',
      timestamp: new Date().toISOString(),
    });

    res.json({ 
      success: true, 
      message: `Access revoked for ${organizationId}` 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;