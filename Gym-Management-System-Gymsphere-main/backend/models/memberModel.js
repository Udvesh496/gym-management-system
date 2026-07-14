const db = require('../config/db');

class MemberModel {
    static async getAllMembers(userId) {
        const query = 'SELECT * FROM members WHERE user_id = ?';
        const [members] = await db.promisePool.execute(query, [userId]);
        return members;
    }

    static async getMemberById(id, userId) {
        const query = 'SELECT * FROM members WHERE id = ? AND user_id = ?';
        const [members] = await db.promisePool.execute(query, [id, userId]);
        return members[0];
    }

    static async createMember(memberData, userId) {
        const query = `
            INSERT INTO members 
            (full_name, email, phone, dob, health_condition, plan_id, trainer_id, plan_start_date, plan_end_date, emergency_name, emergency_phone, user_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await db.promisePool.execute(query, [
            memberData.full_name,
            memberData.email,
            memberData.phone,
            memberData.dob,
            memberData.health_condition,
            memberData.plan_id,
            memberData.trainer_id,
            memberData.plan_start_date,
            memberData.plan_end_date,
            memberData.emergency_name,
            memberData.emergency_phone,
            userId
        ]);
        return result.insertId;
    }

    static async updateMember(id, memberData, userId) {
        // First check if member exists and belongs to user
        const checkQuery = 'SELECT id FROM members WHERE id = ? AND user_id = ?';
        const [members] = await db.promisePool.execute(checkQuery, [id, userId]);
        
        if (members.length === 0) {
            return false;
        }

        const query = `
            UPDATE members 
            SET full_name = COALESCE(?, full_name), 
                email = COALESCE(?, email), 
                phone = COALESCE(?, phone), 
                dob = COALESCE(?, dob),
                health_condition = COALESCE(?, health_condition),
                plan_id = COALESCE(?, plan_id),
                trainer_id = COALESCE(?, trainer_id),
                plan_start_date = COALESCE(?, plan_start_date),
                plan_end_date = COALESCE(?, plan_end_date),
                emergency_name = COALESCE(?, emergency_name),
                emergency_phone = COALESCE(?, emergency_phone)
            WHERE id = ? AND user_id = ?
        `;

        const [result] = await db.promisePool.execute(query, [
            memberData.full_name,
            memberData.email,
            memberData.phone,
            memberData.dob,
            memberData.health_condition,
            memberData.plan_id,
            memberData.trainer_id,
            memberData.plan_start_date,
            memberData.plan_end_date,
            memberData.emergency_name,
            memberData.emergency_phone,
            id,
            userId
        ]);

        return result.affectedRows > 0;
    }

    static async deleteMember(id, userId) {
        const query = 'DELETE FROM members WHERE id = ? AND user_id = ?';
        const [result] = await db.promisePool.execute(query, [id, userId]);
        return result.affectedRows > 0;
    }

    static async getActiveMemberships(userId) {
        const query = 'SELECT * FROM members WHERE membership_status = "active" AND user_id = ?';
        const [members] = await db.promisePool.execute(query, [userId]);
        return members;
    }

    static async getMembersByPlan(planId) {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM members WHERE plan_id = ?', [planId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getMembersByTrainer(trainerId) {
        try {
            const [rows] = await db.promisePool.execute('SELECT * FROM members WHERE trainer_id = ?', [trainerId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async searchMembers(searchTerm) {
        try {
            const [rows] = await db.promisePool.execute(
                `SELECT * FROM members 
                WHERE full_name LIKE ? OR email LIKE ? OR phone LIKE ?`,
                [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getMembersWithExpiringPlans(daysThreshold) {
        try {
            const [rows] = await db.promisePool.execute(
                `SELECT * FROM members 
                WHERE plan_end_date BETWEEN CURDATE() 
                AND DATE_ADD(CURDATE(), INTERVAL ? DAY)`,
                [daysThreshold]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async createSlotBooking(bookingData, userId) {
        try {
            const query = `
                INSERT INTO slot_bookings 
                (member_id, training_slot_id, slot_time, user_id)
                VALUES (?, ?, ?, ?)
            `;
            const [result] = await db.promisePool.execute(query, [
                bookingData.member_id,
                bookingData.training_slot_id,
                bookingData.slot_time,
                userId
            ]);
            return result.insertId;
        } catch (error) {
            throw error;
        }
    }

    static async getSlotBookings(memberId) {
        try {
            const query = `
                SELECT * FROM slot_bookings 
                WHERE member_id = ?
                ORDER BY slot_time ASC
            `;
            const [rows] = await db.promisePool.execute(query, [memberId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async checkSlotAvailability(slotTime) {
        try {
            const query = `
                SELECT COUNT(*) as count 
                FROM slot_bookings 
                WHERE slot_time = ?
            `;
            const [rows] = await db.promisePool.execute(query, [slotTime]);
            return rows[0].count;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = MemberModel; 