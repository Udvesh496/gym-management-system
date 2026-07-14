const db = require('../config/db');

class PlanModel {
    static async getAllPlans(userId) {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM plans WHERE user_id = ?', [userId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getPlanById(id, userId) {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM plans WHERE id = ? AND user_id = ?', [id, userId]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async createPlan(planData, userId) {
        try {
            const { name, duration_months, price, renewal_type, status, benefits } = planData;
            const [result] = await db.promisePool.execute(
                'INSERT INTO plans (name, duration_months, price, renewal_type, status, benefits, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [name, duration_months, price, renewal_type, status, benefits, userId]
            );
            return result.insertId;
        } catch (error) {
            throw error;
        }
    }

    static async updatePlan(id, planData, userId) {
        try {
            const { name, duration_months, price, renewal_type, status, benefits } = planData;
            const [result] = await db.promisePool.execute(
                'UPDATE plans SET name = ?, duration_months = ?, price = ?, renewal_type = ?, status = ?, benefits = ? WHERE id = ? AND user_id = ?',
                [name, duration_months, price, renewal_type, status, benefits, id, userId]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    static async deletePlan(id, userId) {
        try {
            const [result] = await db.promisePool.execute('DELETE FROM plans WHERE id = ? AND user_id = ?', [id, userId]);
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    static async getActivePlans(userId) {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM plans WHERE status = ? AND user_id = ?', ['Active', userId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = PlanModel;