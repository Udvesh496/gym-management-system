const MemberModel = require('../models/memberModel');

class MemberController {
    static async getAllMembers(req, res) {
        try {
            const userId = req.headers.userid;
            const members = await MemberModel.getAllMembers(userId);
            res.json(members);
        } catch (error) {
            console.error('Error in getAllMembers:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getMemberById(req, res) {
        try {
            const { id } = req.params;
            const userId = req.headers.userid;
            const member = await MemberModel.getMemberById(id, userId);
            
            if (!member) {
                return res.status(404).json({ error: 'Member not found' });
            }
            
            res.json(member);
        } catch (error) {
            console.error('Error in getMemberById:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async createMember(req, res) {
        try {
            const memberData = req.body;
            const userId = req.headers.userid;
            
            // Validate required fields
            if (!memberData.full_name || !memberData.email || !memberData.phone) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(memberData.email)) {
                return res.status(400).json({ error: 'Invalid email format' });
            }

            // Validate phone number
            const phoneRegex = /^\d{10}$/;
            if (!phoneRegex.test(memberData.phone)) {
                return res.status(400).json({ error: 'Invalid phone number format' });
            }

            // Validate dates
            if (memberData.plan_start_date && memberData.plan_end_date) {
                const startDate = new Date(memberData.plan_start_date);
                const endDate = new Date(memberData.plan_end_date);
                if (endDate <= startDate) {
                    return res.status(400).json({ error: 'End date must be after start date' });
                }
            }

            // Format dates to MySQL format (YYYY-MM-DD)
            if (memberData.dob) {
                const dobDate = new Date(memberData.dob);
                memberData.dob = dobDate.toISOString().split('T')[0];
            }
            if (memberData.plan_start_date) {
                const startDate = new Date(memberData.plan_start_date);
                memberData.plan_start_date = startDate.toISOString().split('T')[0];
            }
            if (memberData.plan_end_date) {
                const endDate = new Date(memberData.plan_end_date);
                memberData.plan_end_date = endDate.toISOString().split('T')[0];
            }

            // Emergency Contact
            if (!memberData.emergency_name || memberData.emergency_name.length < 2) {
                return res.status(400).json({ error: 'Emergency contact name must be at least 2 characters' });
            }
            
            if (!/^\d{10}$/.test(memberData.emergency_phone)) {
                return res.status(400).json({ error: 'Emergency phone must be 10 digits' });
            }

            const memberId = await MemberModel.createMember(memberData, userId);
            res.status(201).json({ 
                message: 'Member created successfully',
                memberId 
            });
        } catch (error) {
            console.error('Error in createMember:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Email or phone number already exists' });
            }
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async updateMember(req, res) {
        try {
            const { id } = req.params;
            const memberData = req.body;
            const userId = req.headers.userid;

            // Validate required fields
            if (!memberData.full_name || !memberData.email || !memberData.phone) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(memberData.email)) {
                return res.status(400).json({ error: 'Invalid email format' });
            }

            // Validate phone number
            const phoneRegex = /^\d{10}$/;
            if (!phoneRegex.test(memberData.phone)) {
                return res.status(400).json({ error: 'Invalid phone number format' });
            }

            // Validate dates
            if (memberData.plan_start_date && memberData.plan_end_date) {
                const startDate = new Date(memberData.plan_start_date);
                const endDate = new Date(memberData.plan_end_date);
                if (endDate <= startDate) {
                    return res.status(400).json({ error: 'End date must be after start date' });
                }
            }

            // Prepare member data with null for undefined values
            const sanitizedData = {
                full_name: memberData.full_name || null,
                email: memberData.email || null,
                phone: memberData.phone || null,
                dob: memberData.dob || null,
                health_condition: memberData.health_condition || null,
                plan_id: memberData.plan_id || null,
                trainer_id: memberData.trainer_id || null,
                plan_start_date: memberData.plan_start_date || null,
                plan_end_date: memberData.plan_end_date || null,
                emergency_name: memberData.emergency_name || null,
                emergency_phone: memberData.emergency_phone || null
            };

            const success = await MemberModel.updateMember(id, sanitizedData, userId);
            
            if (!success) {
                return res.status(404).json({ error: 'Member not found' });
            }
            
            res.json({ message: 'Member updated successfully' });
        } catch (error) {
            console.error('Error in updateMember:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Email or phone number already exists' });
            }
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async deleteMember(req, res) {
        try {
            const { id } = req.params;
            const userId = req.headers.userid;
            const success = await MemberModel.deleteMember(id, userId);
            
            if (!success) {
                return res.status(404).json({ error: 'Member not found' });
            }
            
            res.json({ message: 'Member deleted successfully' });
        } catch (error) {
            console.error('Error in deleteMember:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getActiveMemberships(req, res) {
        try {
            const userId = req.headers.userid;
            const members = await MemberModel.getActiveMemberships(userId);
            res.json(members);
        } catch (error) {
            console.error('Error in getActiveMemberships:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getMembersByPlan(req, res) {
        try {
            const { planId } = req.params;
            const members = await MemberModel.getMembersByPlan(planId);
            res.json(members);
        } catch (error) {
            console.error('Error in getMembersByPlan:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getMembersByTrainer(req, res) {
        try {
            const { trainerId } = req.params;
            const members = await MemberModel.getMembersByTrainer(trainerId);
            res.json(members);
        } catch (error) {
            console.error('Error in getMembersByTrainer:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async searchMembers(req, res) {
        try {
            const { term } = req.query;
            if (!term) {
                return res.status(400).json({ error: 'Search term is required' });
            }

            const members = await MemberModel.searchMembers(term);
            res.json(members);
        } catch (error) {
            console.error('Error in searchMembers:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getMembersWithExpiringPlans(req, res) {
        try {
            const { days = 7 } = req.query; // Default to 7 days
            const members = await MemberModel.getMembersWithExpiringPlans(days);
            res.json(members);
        } catch (error) {
            console.error('Error in getMembersWithExpiringPlans:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async createSlotBooking(req, res) {
        try {
            const bookingData = req.body;
            const userId = req.headers.userid;

            // Validate required fields
            if (!bookingData.member_id || !bookingData.slot_time) {
                return res.status(400).json({ error: 'Missing required booking fields' });
            }

            // Check slot availability
            const bookingCount = await MemberModel.checkSlotAvailability(
                bookingData.slot_time
            );

            // Assuming max 5 bookings per slot
            if (bookingCount >= 5) {
                return res.status(400).json({ error: 'This time slot is fully booked' });
            }

            const bookingId = await MemberModel.createSlotBooking(bookingData, userId);
            res.status(201).json({
                message: 'Slot booking created successfully',
                bookingId
            });
        } catch (error) {
            console.error('Error in createSlotBooking:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getMemberSlotBookings(req, res) {
        try {
            const { memberId } = req.params;
            const bookings = await MemberModel.getSlotBookings(memberId);
            res.json(bookings);
        } catch (error) {
            console.error('Error in getMemberSlotBookings:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}

module.exports = MemberController; 