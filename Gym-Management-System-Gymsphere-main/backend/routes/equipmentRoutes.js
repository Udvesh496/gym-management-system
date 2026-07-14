const express = require('express');
const router = express.Router();
const path = require('path');
const EquipmentController = require('../controllers/equipmentController');

// Routes
router.get('/', EquipmentController.getAllEquipment);
router.get('/search', EquipmentController.searchEquipment);
router.get('/:id', EquipmentController.getEquipmentById);
router.post('/', EquipmentController.createEquipment);
router.put('/:id', EquipmentController.updateEquipment);
router.delete('/:id', EquipmentController.deleteEquipment);

module.exports = router; 