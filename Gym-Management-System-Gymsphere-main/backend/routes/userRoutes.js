// backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');

// Authentication routes
router.post('/login', UserController.login);
router.post('/', UserController.createUser);

// User management routes
router.get('/', UserController.getAllUsers);
router.get('/:id', UserController.getUserById);
router.put('/:id', UserController.updateUser);
router.delete('/:id', UserController.deleteUser);

// Get user profile
router.get('/profile/:id', UserController.getUserProfile);

router.get('/test', (req, res) => {
  res.json({ message: 'User routes working!' });
});

module.exports = router;