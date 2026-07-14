const express = require('express');
const router = express.Router();
const TrainerController = require('../controllers/trainerController');

// Search trainers
router.get('/search', TrainerController.searchTrainers);

// Get all trainers
router.get('/', TrainerController.getAllTrainers);

// Get available trainers by time slot
router.get('/available', TrainerController.getAvailableTrainers);

// Get trainers by specialization
router.get('/specialization', TrainerController.getTrainersBySpecialization);

// Get trainer by ID
router.get('/:id', TrainerController.getTrainerById);

// Create new trainer
router.post('/', TrainerController.createTrainer);

// Update trainer
router.put('/:id', TrainerController.updateTrainer);

// Delete trainer
router.delete('/:id', TrainerController.deleteTrainer);

module.exports = router; 