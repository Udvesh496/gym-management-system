const EquipmentModel = require('../models/equipmentModel');
const path = require('path');
const fs = require('fs').promises;

class EquipmentController {
    static async getAllEquipment(req, res) {
        try {
            const userId = req.headers.userid;
            const equipment = await EquipmentModel.getAllEquipment(userId);
            res.json(equipment);
        } catch (error) {
            res.status(error.statusCode || 500).json({ error: error.message || 'Internal server error' });
        }
    }

    static async getEquipmentById(req, res) {
        try {
            const { id } = req.params;
            const userId = req.headers.userid;
            const equipment = await EquipmentModel.getEquipmentById(id, userId);
            
            if (!equipment) {
                return res.status(404).json({ error: 'Equipment not found' });
            }
            
            res.json(equipment);
        } catch (error) {
            res.status(error.statusCode || 500).json({ error: error.message });
        }
    }

    static async createEquipment(req, res) {
        try {
            const userId = req.headers.userid;
            if (!userId) {
                return res.status(400).json({ error: 'User ID is required' });
            }

            const { name, price, units, type, purchase_date } = req.body;
            
            if (!name || !price || !units) {
                return res.status(400).json({ error: 'Name, price, and units are required' });
            }

            let imagePath = null;

            if (req.files && req.files.image) {
                const file = req.files.image;
                const uploadDir = path.join(__dirname, '../../public/uploads/equipment');
                
                await fs.mkdir(uploadDir, { recursive: true });

                const ext = path.extname(file.name);
                const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`;
                const filepath = path.join(uploadDir, filename);

                await file.mv(filepath);
                imagePath = `/uploads/equipment/${filename}`;
            }

            const equipmentData = {
                name: name.trim(),
                price: parseFloat(price),
                units: parseInt(units),
                type: type ? type.trim() : null,
                purchase_date: purchase_date || null,
                image_path: imagePath
            };

            const equipmentId = await EquipmentModel.createEquipment(equipmentData, userId);
            const createdEquipment = await EquipmentModel.getEquipmentById(equipmentId, userId);
            
            res.status(201).json({
                message: 'Equipment created successfully',
                equipment: createdEquipment
            });
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Equipment with this name already exists' });
            }
            res.status(error.statusCode || 500).json({ error: error.message || 'Failed to create equipment' });
        }
    }

    static async updateEquipment(req, res) {
        try {
            const { id } = req.params;
            const userId = req.headers.userid;
            
            if (!userId) {
                return res.status(400).json({ error: 'User ID is required' });
            }

            const existingEquipment = await EquipmentModel.getEquipmentById(id, userId);
            if (!existingEquipment) {
                return res.status(404).json({ error: 'Equipment not found' });
            }

            const { name, price, units, type, purchase_date } = req.body;
            if (!name || !price || !units) {
                return res.status(400).json({ error: 'Name, price, and units are required' });
            }

            let imagePath = existingEquipment.image_path;

            if (req.files && req.files.image) {
                const file = req.files.image;
                const uploadDir = path.join(__dirname, '../../public/uploads/equipment');
                
                await fs.mkdir(uploadDir, { recursive: true });

                if (existingEquipment.image_path) {
                    const oldPath = path.join(__dirname, '../../public', existingEquipment.image_path);
                    try {
                        await fs.unlink(oldPath);
                    } catch (err) {
                        // Ignore error if file doesn't exist
                    }
                }

                const ext = path.extname(file.name);
                const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`;
                const filepath = path.join(uploadDir, filename);

                await file.mv(filepath);
                imagePath = `/uploads/equipment/${filename}`;
            }

            const equipmentData = {
                name: name.trim(),
                price: parseFloat(price),
                units: parseInt(units),
                type: type ? type.trim() : null,
                purchase_date: purchase_date || null,
                image_path: imagePath
            };

            await EquipmentModel.updateEquipment(id, equipmentData, userId);
            const updatedEquipment = await EquipmentModel.getEquipmentById(id, userId);
            
            res.json({
                message: 'Equipment updated successfully',
                equipment: updatedEquipment
            });
        } catch (error) {
            res.status(error.statusCode || 500).json({ error: error.message || 'Failed to update equipment' });
        }
    }

    static async deleteEquipment(req, res) {
        try {
            const { id } = req.params;
            const userId = req.headers.userid;
            
            if (!userId) {
                return res.status(400).json({ error: 'User ID is required' });
            }
            
            const equipment = await EquipmentModel.getEquipmentById(id, userId);
            if (!equipment) {
                return res.status(404).json({ error: 'Equipment not found' });
            }

            if (equipment.image_path) {
                const imagePath = path.join(__dirname, '../../public', equipment.image_path);
                try {
                    await fs.unlink(imagePath);
                } catch (err) {
                    // Ignore error if file doesn't exist
                }
            }

            await EquipmentModel.deleteEquipment(id, userId);
            res.json({ message: 'Equipment deleted successfully' });
        } catch (error) {
            res.status(error.statusCode || 500).json({ error: error.message || 'Failed to delete equipment' });
        }
    }

    static async searchEquipment(req, res) {
        try {
            const userId = req.headers.userid;
            if (!userId) {
                return res.status(400).json({ error: 'User ID is required' });
            }

            const searchTerm = req.query.term || '';
            const equipment = await EquipmentModel.searchEquipment(searchTerm, userId);
            res.json(equipment);
        } catch (error) {
            res.status(error.statusCode || 500).json({ 
                error: error.message || 'Failed to search equipment' 
            });
        }
    }
}

module.exports = EquipmentController; 