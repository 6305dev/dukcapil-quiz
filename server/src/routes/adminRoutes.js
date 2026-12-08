const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const doorprizeController = require('../controllers/doorprizeController');
const rankingRaffleController = require('../controllers/rankingRaffleController');
const authenticate = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');

router.use(authenticate, isAdmin);

router.get('/dashboard', adminController.getDashboard);

// Users CRUD
router.get('/users', adminController.getUsers);
router.post('/users', adminController.createUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Quizzes CRUD
router.get('/quizzes', adminController.getQuizzes);
router.post('/quizzes', adminController.createQuiz);
router.put('/quizzes/:id', adminController.updateQuiz);
router.delete('/quizzes/:id', adminController.deleteQuiz);

// Questions CRUD
router.get('/questions', adminController.getQuestions);
router.post('/questions', adminController.createQuestion);
router.put('/questions/:id', adminController.updateQuestion);
router.delete('/questions/:id', adminController.deleteQuestion);

// Scores & Ranking
router.get('/scores', adminController.getScores);
router.get('/ranking', adminController.getAdminRanking);

// Doorprize Prizes CRUD
router.get('/doorprize', doorprizeController.getAdminPrizes);
router.post('/doorprize', doorprizeController.createPrize);
router.put('/doorprize/:id', doorprizeController.updatePrize);
router.delete('/doorprize/:id', doorprizeController.deletePrize);

// Ranking Top 100 Raffle
router.get('/ranking-raffle', rankingRaffleController.getRaffleState);
router.post('/ranking-raffle/winners', rankingRaffleController.recordWinner);
router.patch('/ranking-raffle/winners/:id/forfeit', rankingRaffleController.forfeitWinner);
router.delete('/ranking-raffle/winners/:id', rankingRaffleController.deleteWinner);
router.delete('/ranking-raffle/reset', rankingRaffleController.resetRaffle);
router.post('/ranking-raffle/prizes', rankingRaffleController.createPrize);
router.put('/ranking-raffle/prizes/:id', rankingRaffleController.updatePrize);
router.delete('/ranking-raffle/prizes/:id', rankingRaffleController.deletePrize);

module.exports = router;
