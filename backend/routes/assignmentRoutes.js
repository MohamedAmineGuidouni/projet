const express = require('express');
const router = express.Router();
const { getCandidates, assignUser } = require('../controllers/assignmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/candidates/:taskId', protect, authorize('coordinator', 'superadmin'), getCandidates);
router.post('/assign/:taskId', protect, authorize('coordinator', 'superadmin'), assignUser);

module.exports = router;
