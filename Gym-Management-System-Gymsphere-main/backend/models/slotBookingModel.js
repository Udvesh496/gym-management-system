const db = require('../config/db');

class SlotBookingModel {
    static async getAllBookings(userId) {
        try {
            const [rows] = await db.query(
                'SELECT * FROM slot_bookings WHERE user_id = ?',
                [userId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getBookingById(id, userId) {
        try {
            const [rows] = await db.query(
                'SELECT * FROM slot_bookings WHERE id = ? AND user_id = ?',
                [id, userId]
            );
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async createBooking(bookingData, userId) {
        try {
            const { member_id, slot_id, booking_date, status } = bookingData;
            const [result] = await db.query(
                'INSERT INTO slot_bookings (member_id, slot_id, booking_date, status, user_id) VALUES (?, ?, ?, ?, ?)',
                [member_id, slot_id, booking_date, status, userId]
            );
            return result.insertId;
        } catch (error) {
            throw error;
        }
    }

    static async updateBooking(id, bookingData, userId) {
        try {
            const { member_id, slot_id, booking_date, status } = bookingData;
            await db.query(
                'UPDATE slot_bookings SET member_id = ?, slot_id = ?, booking_date = ?, status = ? WHERE id = ? AND user_id = ?',
                [member_id, slot_id, booking_date, status, id, userId]
            );
            return true;
        } catch (error) {
            throw error;
        }
    }

    static async deleteBooking(id, userId) {
        try {
            await db.query(
                'DELETE FROM slot_bookings WHERE id = ? AND user_id = ?',
                [id, userId]
            );
            return true;
        } catch (error) {
            throw error;
        }
    }

    static async getBookingsByMember(memberId, userId) {
        try {
            const [rows] = await db.query(
                'SELECT * FROM slot_bookings WHERE member_id = ? AND user_id = ?',
                [memberId, userId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getBookingsByDate(date, userId) {
        try {
            const [rows] = await db.query(
                'SELECT * FROM slot_bookings WHERE DATE(booking_date) = ? AND user_id = ?',
                [date, userId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async checkSlotAvailability(slotId, date, userId) {
        try {
            const [rows] = await db.query(
                'SELECT COUNT(*) as count FROM slot_bookings WHERE slot_id = ? AND DATE(booking_date) = ? AND user_id = ?',
                [slotId, date, userId]
            );
            return rows[0].count === 0;
        } catch (error) {
            throw error;
        }
    }

    static async getAvailableSlotsWithCapacity(date, userId) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    ts.*,
                    COUNT(sb.id) as current_capacity
                FROM training_slots ts
                LEFT JOIN slot_bookings sb ON 
                    ts.id = sb.training_slot_id AND 
                    DATE(sb.booking_date) = ? AND
                    sb.user_id = ?
                GROUP BY ts.id
                ORDER BY ts.start_time
            `, [date, userId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async checkSlotAvailabilityForPlanDuration(slotIds, startDate, endDate, planType, userId) {
        try {
            const query = `
                WITH RECURSIVE dates AS (
                    SELECT ? as date
                    UNION ALL
                    SELECT DATE_ADD(date, INTERVAL 1 DAY)
                    FROM dates
                    WHERE date < ?
                )
                SELECT 
                    ts.id as slot_id,
                    COUNT(DISTINCT d.date) as total_days,
                    COUNT(DISTINCT CASE 
                        WHEN (SELECT COUNT(*) 
                              FROM slot_bookings sb2 
                              WHERE sb2.training_slot_id = ts.id 
                              AND DATE(sb2.booking_date) = d.date
                              AND sb2.user_id = ?) >= ts.max_capacity 
                        THEN d.date 
                        END) as unavailable_days,
                    GROUP_CONCAT(DISTINCT CASE 
                        WHEN (SELECT COUNT(*) 
                              FROM slot_bookings sb2 
                              WHERE sb2.training_slot_id = ts.id 
                              AND DATE(sb2.booking_date) = d.date
                              AND sb2.user_id = ?) >= ts.max_capacity 
                        THEN d.date 
                        END) as unavailable_dates
                FROM training_slots ts
                CROSS JOIN dates d
                WHERE ts.id IN (?)
                ${planType === 'weekday' ? 'AND WEEKDAY(d.date) < 5' : ''}
                GROUP BY ts.id
            `;

            const [rows] = await db.query(query, [startDate, endDate, userId, userId, slotIds]);

            return rows.map(row => ({
                slot_id: row.slot_id,
                unavailable_dates: row.unavailable_dates ? row.unavailable_dates.split(',') : [],
                availability_percentage: ((row.total_days - row.unavailable_days) / row.total_days) * 100
            }));
        } catch (error) {
            throw error;
        }
    }

    static async createRecurringBookings(memberId, slotId, startDate, endDate, planType, userId) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Get dates between start and end date
            const [dates] = await connection.query(`
                WITH RECURSIVE dates AS (
                    SELECT ? as date
                    UNION ALL
                    SELECT DATE_ADD(date, INTERVAL 1 DAY)
                    FROM dates
                    WHERE date < ?
                )
                SELECT date 
                FROM dates
                WHERE ${planType === 'weekday' ? 'WEEKDAY(date) < 5' : '1=1'}
            `, [startDate, endDate]);

            const created = [];
            const skipped = [];

            // Process each date
            for (const { date } of dates) {
                // Check capacity for this date
                const [capacity] = await connection.query(`
                    SELECT COUNT(*) as count 
                    FROM slot_bookings 
                    WHERE training_slot_id = ? 
                    AND DATE(booking_date) = ?
                    AND user_id = ?
                `, [slotId, date, userId]);

                const [maxCapacity] = await connection.query(
                    'SELECT max_capacity FROM training_slots WHERE id = ?',
                    [slotId]
                );

                if (capacity[0].count < maxCapacity[0].max_capacity) {
                    // Create booking
                    await connection.query(`
                        INSERT INTO slot_bookings 
                        (member_id, training_slot_id, booking_date, user_id) 
                        VALUES (?, ?, ?, ?)
                    `, [memberId, slotId, date, userId]);
                    created.push(date);
                } else {
                    skipped.push(date);
                }
            }

            await connection.commit();
            return { created, skipped };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async updateMemberRecurringSlot(memberId, slotId, userId) {
        try {
            await db.query(`
                UPDATE members 
                SET recurring_slot_id = ? 
                WHERE id = ? AND user_id = ?
            `, [slotId, memberId, userId]);
            return true;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = SlotBookingModel; 