const db = require('../config/db');

class TrainerModel {
    static async getAllTrainers(userId) {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM trainers WHERE user_id = ?', [userId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getTrainerById(id, userId) {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM trainers WHERE id = ? AND user_id = ?', [id, userId]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async createTrainer(trainerData, userId) {
        try {
            const { full_name, email, phone, specialization, experience, salary, time_slot, max_clients } = trainerData;
            const [result] = await db.promisePool.execute(
                'INSERT INTO trainers (full_name, email, phone, specialization, experience, salary, time_slot, max_clients, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [full_name, email, phone, specialization, experience, salary, time_slot, max_clients, userId]
            );
            return result.insertId;
        } catch (error) {
            throw error;
        }
    }

    static async updateTrainer(id, trainerData, userId) {
        try {
            const { full_name, email, phone, specialization, experience, salary, time_slot, max_clients } = trainerData;
            const [result] = await db.promisePool.execute(
                'UPDATE trainers SET full_name = ?, email = ?, phone = ?, specialization = ?, experience = ?, salary = ?, time_slot = ?, max_clients = ? WHERE id = ? AND user_id = ?',
                [full_name, email, phone, specialization, experience, salary, time_slot, max_clients, id, userId]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    static async deleteTrainer(id, userId) {
        try {
            const [result] = await db.promisePool.execute('DELETE FROM trainers WHERE id = ? AND user_id = ?', [id, userId]);
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    static async getAvailableTrainers(timeSlot, userId) {
        try {
            const [rows] = await db.promisePool.execute(
                'SELECT * FROM trainers WHERE time_slot = ? AND user_id = ? AND (SELECT COUNT(*) FROM members WHERE trainer_id = trainers.id) < max_clients',
                [timeSlot, userId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getTrainersBySpecialization(specialization, userId) {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM trainers WHERE specialization = ? AND user_id = ?', [specialization, userId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async searchTrainers(searchTerm, userId) {
        try {
            const searchPattern = `%${searchTerm}%`;
            const [rows] = await db.promisePool.execute(
                `SELECT * FROM trainers 
                WHERE user_id = ? 
                AND (
                    full_name LIKE ? OR 
                    email LIKE ? OR 
                    phone LIKE ? OR 
                    specialization LIKE ?
                )`,
                [userId, searchPattern, searchPattern, searchPattern, searchPattern]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = TrainerModel; 