const express = require('express');
const router = express.Router();
const SlotBookingController = require('../controllers/slotBookingController');

// Get all bookings
router.get('/', SlotBookingController.getAllBookings);

// Get booking by ID
router.get('/:id', SlotBookingController.getBookingById);

// Create new booking
router.post('/', SlotBookingController.createBooking);

// Update booking
router.put('/:id', SlotBookingController.updateBooking);

// Delete booking
router.delete('/:id', SlotBookingController.deleteBooking);

// Get bookings by member
router.get('/member/:memberId', SlotBookingController.getBookingsByMember);

// Get bookings by date
router.get('/date/:date', SlotBookingController.getBookingsByDate);

// Check slot availability
router.get('/check-availability', SlotBookingController.checkSlotAvailability);

// Get available slots
router.get('/available', SlotBookingController.getAvailableSlots);

// Create recurring bookings
router.post('/recurring', SlotBookingController.createRecurringBookings);

module.exports = router; 