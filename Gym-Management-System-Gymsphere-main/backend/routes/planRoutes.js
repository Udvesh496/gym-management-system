const express = require('express');
const router = express.Router();
const {
    getAllPlans,
    getPlanById,
    createPlan,
    updatePlan,
    deletePlan,
    getActivePlans
} = require('../controllers/planController');

// Get all plans
router.get('/', getAllPlans);

// Get active plans
router.get('/status/active', getActivePlans);

// Get plan by ID
router.get('/:id', getPlanById);

// Create new plan
router.post('/', createPlan);

// Update plan
router.put('/:id', updatePlan);

// Delete plan
router.delete('/:id', deletePlan);

module.exports = router; 