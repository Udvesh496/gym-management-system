const TrainerModel = require('../models/trainerModel');

class TrainerController {
    static async getAllTrainers(req, res) {
        try {
            const userId = req.headers.userid;
            const trainers = await TrainerModel.getAllTrainers(userId);
            res.json(trainers);
        } catch (error) {
            console.error('Error in getAllTrainers:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getTrainerById(req, res) {
        try {
            const { id } = req.params;
            const userId = req.headers.userid;
            const trainer = await TrainerModel.getTrainerById(id, userId);
            
            if (!trainer) {
                return res.status(404).json({ error: 'Trainer not found' });
            }
            
            res.json(trainer);
        } catch (error) {
            console.error('Error in getTrainerById:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async createTrainer(req, res) {
        try {
            const trainerData = req.body;
            const userId = req.headers.userid;
            
            // Validate required fields
            if (!trainerData.full_name || !trainerData.email || !trainerData.phone) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(trainerData.email)) {
                return res.status(400).json({ error: 'Invalid email format' });
            }

            // Validate phone number
            const phoneRegex = /^\d{10}$/;
            if (!phoneRegex.test(trainerData.phone)) {
                return res.status(400).json({ error: 'Invalid phone number format' });
            }

            const trainerId = await TrainerModel.createTrainer(trainerData, userId);
            res.status(201).json({ 
                message: 'Trainer created successfully',
                trainerId 
            });
        } catch (error) {
            console.error('Error in createTrainer:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Email or phone number already exists' });
            }
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async updateTrainer(req, res) {
        try {
            const { id } = req.params;
            const trainerData = req.body;
            const userId = req.headers.userid;
            
            // Validate required fields
            if (!trainerData.full_name || !trainerData.email || !trainerData.phone) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(trainerData.email)) {
                return res.status(400).json({ error: 'Invalid email format' });
            }

            // Validate phone number
            const phoneRegex = /^\d{10}$/;
            if (!phoneRegex.test(trainerData.phone)) {
                return res.status(400).json({ error: 'Invalid phone number format' });
            }

            const success = await TrainerModel.updateTrainer(id, trainerData, userId);
            
            if (!success) {
                return res.status(404).json({ error: 'Trainer not found' });
            }
            
            res.json({ message: 'Trainer updated successfully' });
        } catch (error) {
            console.error('Error in updateTrainer:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Email or phone number already exists' });
            }
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async deleteTrainer(req, res) {
        try {
            const { id } = req.params;
            const userId = req.headers.userid;
            const success = await TrainerModel.deleteTrainer(id, userId);
            
            if (!success) {
                return res.status(404).json({ error: 'Trainer not found' });
            }
            
            res.json({ message: 'Trainer deleted successfully' });
        } catch (error) {
            console.error('Error in deleteTrainer:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getAvailableTrainers(req, res) {
        try {
            const { timeSlot } = req.query;
            const userId = req.headers.userid;
            if (!timeSlot) {
                return res.status(400).json({ error: 'Time slot is required' });
            }

            const trainers = await TrainerModel.getAvailableTrainers(timeSlot, userId);
            res.json(trainers);
        } catch (error) {
            console.error('Error in getAvailableTrainers:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getTrainersBySpecialization(req, res) {
        try {
            const { specialization } = req.query;
            const userId = req.headers.userid;
            if (!specialization) {
                return res.status(400).json({ error: 'Specialization is required' });
            }

            const trainers = await TrainerModel.getTrainersBySpecialization(specialization, userId);
            res.json(trainers);
        } catch (error) {
            console.error('Error in getTrainersBySpecialization:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async searchTrainers(req, res) {
        try {
            const { term } = req.query;
            const userId = req.headers.userid;

            if (!term) {
                const trainers = await TrainerModel.getAllTrainers(userId);
                return res.json(trainers);
            }

            const trainers = await TrainerModel.searchTrainers(term, userId);
            res.json(trainers);
        } catch (error) {
            console.error('Error in searchTrainers:', error);
            res.status(500).json({ error: 'Failed to search trainers' });
        }
    }
}

module.exports = TrainerController; 