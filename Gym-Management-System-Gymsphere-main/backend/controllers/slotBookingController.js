const SlotBookingModel = require('../models/slotBookingModel');

class SlotBookingController {
    static async getAllBookings(req, res) {
        try {
            const userId = req.headers.userid;
            const bookings = await SlotBookingModel.getAllBookings(userId);
            res.json(bookings);
        } catch (error) {
            console.error('Error in getAllBookings:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getBookingById(req, res) {
        try {
            const { id } = req.params;
            const userId = req.headers.userid;
            const booking = await SlotBookingModel.getBookingById(id, userId);
            
            if (!booking) {
                return res.status(404).json({ error: 'Booking not found' });
            }
            
            res.json(booking);
        } catch (error) {
            console.error('Error in getBookingById:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async createBooking(req, res) {
        try {
            const bookingData = req.body;
            const userId = req.headers.userid;
            
            // Validate required fields
            if (!bookingData.member_id || !bookingData.slot_id || !bookingData.booking_date) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            // Validate date format
            const bookingDate = new Date(bookingData.booking_date);
            if (isNaN(bookingDate.getTime())) {
                return res.status(400).json({ error: 'Invalid date format' });
            }

            const bookingId = await SlotBookingModel.createBooking(bookingData, userId);
            res.status(201).json({ 
                message: 'Booking created successfully',
                bookingId 
            });
        } catch (error) {
            console.error('Error in createBooking:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async updateBooking(req, res) {
        try {
            const { id } = req.params;
            const bookingData = req.body;
            const userId = req.headers.userid;

            // Validate required fields
            if (!bookingData.member_id || !bookingData.slot_id || !bookingData.booking_date) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            // Validate date format
            const bookingDate = new Date(bookingData.booking_date);
            if (isNaN(bookingDate.getTime())) {
                return res.status(400).json({ error: 'Invalid date format' });
            }

            const success = await SlotBookingModel.updateBooking(id, bookingData, userId);
            
            if (!success) {
                return res.status(404).json({ error: 'Booking not found' });
            }
            
            res.json({ message: 'Booking updated successfully' });
        } catch (error) {
            console.error('Error in updateBooking:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async deleteBooking(req, res) {
        try {
            const { id } = req.params;
            const userId = req.headers.userid;
            const success = await SlotBookingModel.deleteBooking(id, userId);
            
            if (!success) {
                return res.status(404).json({ error: 'Booking not found' });
            }
            
            res.json({ message: 'Booking deleted successfully' });
        } catch (error) {
            console.error('Error in deleteBooking:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getBookingsByMember(req, res) {
        try {
            const { memberId } = req.params;
            const userId = req.headers.userid;
            const bookings = await SlotBookingModel.getBookingsByMember(memberId, userId);
            res.json(bookings);
        } catch (error) {
            console.error('Error in getBookingsByMember:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getBookingsByDate(req, res) {
        try {
            const { date } = req.params;
            const userId = req.headers.userid;
            const bookings = await SlotBookingModel.getBookingsByDate(date, userId);
            res.json(bookings);
        } catch (error) {
            console.error('Error in getBookingsByDate:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async checkSlotAvailability(req, res) {
        try {
            const { slotId, date } = req.query;
            const userId = req.headers.userid;
            
            if (!slotId || !date) {
                return res.status(400).json({ error: 'Slot ID and date are required' });
            }

            const isAvailable = await SlotBookingModel.checkSlotAvailability(slotId, date, userId);
            res.json({ available: isAvailable });
        } catch (error) {
            console.error('Error in checkSlotAvailability:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getAvailableSlots(req, res) {
        try {
            const { date, plan_start_date, plan_end_date, plan_type } = req.query;
            const userId = req.headers.userid;

            if (!date) {
                return res.status(400).json({ error: 'Date is required' });
            }

            // Get all slots with their current booking counts
            const slots = await SlotBookingModel.getAvailableSlotsWithCapacity(date, userId);

            // If plan dates are provided, check availability across the plan duration
            if (plan_start_date && plan_end_date) {
                const availabilityCheck = await SlotBookingModel.checkSlotAvailabilityForPlanDuration(
                    slots.map(s => s.id),
                    plan_start_date,
                    plan_end_date,
                    plan_type,
                    userId
                );

                // Merge availability data with slot information
                slots.forEach(slot => {
                    const availability = availabilityCheck.find(a => a.slot_id === slot.id);
                    if (availability) {
                        slot.unavailable_dates = availability.unavailable_dates;
                        slot.availability_percentage = availability.availability_percentage;
                    }
                });
            }

            res.json({ slots });
        } catch (error) {
            console.error('Error in getAvailableSlots:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async createRecurringBookings(req, res) {
        try {
            const { member_id, slot_id, plan_start_date, plan_end_date, plan_type } = req.body;
            const userId = req.headers.userid;

            if (!member_id || !slot_id || !plan_start_date || !plan_end_date) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            // Create recurring bookings
            const result = await SlotBookingModel.createRecurringBookings(
                member_id,
                slot_id,
                plan_start_date,
                plan_end_date,
                plan_type,
                userId
            );

            // Update member's recurring slot
            await SlotBookingModel.updateMemberRecurringSlot(member_id, slot_id, userId);

            res.status(201).json({
                message: 'Recurring bookings created successfully',
                created_bookings: result.created,
                skipped_dates: result.skipped
            });
        } catch (error) {
            console.error('Error in createRecurringBookings:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}

module.exports = SlotBookingController; 