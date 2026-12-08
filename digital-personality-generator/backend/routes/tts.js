const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { speak } = require('../controllers/ttsController');

router.post('/', protect, speak);

module.exports = router;
