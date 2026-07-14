const express = require('express');
const router = express.Router();
const MemberController = require('../controllers/memberController');

// Get all members
router.get('/', MemberController.getAllMembers);

// Search members
router.get('/search', MemberController.searchMembers);

// Get members with expiring plans
router.get('/expiring', MemberController.getMembersWithExpiringPlans);

// Get members by plan
router.get('/plan/:planId', MemberController.getMembersByPlan);

// Get members by trainer
router.get('/trainer/:trainerId', MemberController.getMembersByTrainer);

// Get member by ID
router.get('/:id', MemberController.getMemberById);

// Create new member
router.post('/', MemberController.createMember);

// Update member
router.put('/:id', MemberController.updateMember);

// Delete member
router.delete('/:id', MemberController.deleteMember);

// Slot booking routes
router.post('/:memberId/slots', MemberController.createSlotBooking);
router.get('/:memberId/slots', MemberController.getMemberSlotBookings);

module.exports = router; 