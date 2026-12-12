const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/v37Controller');

router.get('/sync', protect, c.getSync);
router.put('/sync', protect, c.putSync);
router.delete('/sync', protect, c.deleteSync);
router.put('/sync/weekly', protect, c.setWeekly);
router.all('/weekly/run', c.cronRun);
router.get('/weekly/unsub', c.unsub);

router.get('/ref/me', protect, c.refMe);
router.post('/ref/claim', protect, c.refClaim);

router.post('/room', protect, c.createRoom);
router.get('/room/mine', protect, c.myRooms);
router.get('/room/:code', c.roomPublic);
router.get('/room/:code/full', protect, c.getRoom);
router.post('/room/:code/join', protect, c.joinRoom);
router.post('/room/:code/leave', protect, c.leaveRoom);

module.exports = router;
