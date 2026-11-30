const express = require('express');
const router = express.Router();
const doorprizeController = require('../controllers/doorprizeController');
const authenticate = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');

router.get('/prizes', doorprizeController.getPublicPrizes);
router.post('/prizes/:id/claim', doorprizeController.claimPrize);
router.get('/history', doorprizeController.getSpinHistory);
router.post('/history', doorprizeController.recordSpin);
router.delete('/history', authenticate, isAdmin, doorprizeController.clearSpinHistory);

module.exports = router;
