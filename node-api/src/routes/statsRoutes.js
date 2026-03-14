const { Router } = require('express');
const { calculateStats } = require('../controllers/statsController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = Router();

router.post('/stats', authMiddleware, calculateStats);

module.exports = router;
