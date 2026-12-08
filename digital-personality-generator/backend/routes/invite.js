const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { createInvite, getInvite, joinInvite, myInvites } = require('../controllers/inviteController');

router.post('/', protect, createInvite);
router.get('/mine', protect, myInvites);
router.get('/:code', getInvite);
router.post('/:code/join', protect, joinInvite);

module.exports = router;
