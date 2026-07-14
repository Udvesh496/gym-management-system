const db = require('../config/db');

class UserModel {
    static async getAllUsers() {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM users');
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getUserById(id) {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM users WHERE id = ?', [id]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async getUserByEmail(email) {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM users WHERE email = ?', [email]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async getUserByPhone(phone) {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM users WHERE phone = ?', [phone]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async createUser(userData) {
        try {
            const { fullname, email, password, gender, age, phone, gym_name, state, city } = userData;
            const [result] = await db.promisePool.execute(
                'INSERT INTO users (fullname, email, password, gender, age, phone, gym_name, state, city) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [fullname, email, password, gender, age, phone, gym_name, state, city]
            );
            return result.insertId;
        } catch (error) {
            throw error;
        }
    }

    static async updateUser(id, userData) {
        try {
            const { fullname, email, password, gender, age, phone, gym_name, state, city } = userData;
            const [result] = await db.promisePool.execute(
                'UPDATE users SET fullname = ?, email = ?, password = ?, gender = ?, age = ?, phone = ?, gym_name = ?, state = ?, city = ? WHERE id = ?',
                [fullname, email, password, gender, age, phone, gym_name, state, city, id]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    static async deleteUser(id) {
        try {
            const [result] = await db.promisePool.execute('DELETE FROM users WHERE id = ?', [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = UserModel; 