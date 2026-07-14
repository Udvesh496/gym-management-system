const PlanModel = require('../models/planModel');

// Get all plans
exports.getAllPlans = async (req, res) => {
    try {
        const userId = req.headers.userid;
        if (!userId) {
            return res.status(401).json({ message: 'User ID is required' });
        }
        const plans = await PlanModel.getAllPlans(userId);
        res.json(plans);
    } catch (error) {
        console.error('Error in getAllPlans:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get plan by ID
exports.getPlanById = async (req, res) => {
    try {
        const userId = req.headers.userid;
        if (!userId) {
            return res.status(401).json({ message: 'User ID is required' });
        }
        const plan = await PlanModel.getPlanById(req.params.id, userId);
        if (plan) {
            res.json(plan);
        } else {
            res.status(404).json({ message: 'Plan not found' });
        }
    } catch (error) {
        console.error('Error in getPlanById:', error);
        res.status(500).json({ message: error.message });
    }
};

// Create new plan
exports.createPlan = async (req, res) => {
    try {
        const userId = req.headers.userid;
        if (!userId) {
            return res.status(401).json({ message: 'User ID is required' });
        }

        const planData = {
            name: req.body.name,
            duration_months: req.body.duration_months,
            price: req.body.price,
            renewal_type: req.body.renewal_type,
            status: req.body.status,
            benefits: req.body.benefits,
            user_id: userId // Use the userId from headers
        };

        // Validate required fields
        if (!planData.name || !planData.duration_months || !planData.price) {
            return res.status(400).json({ message: 'Name, duration, and price are required' });
        }

        const planId = await PlanModel.createPlan(planData, userId);
        res.status(201).json({
            message: 'Plan created successfully',
            planId
        });
    } catch (error) {
        console.error('Error in createPlan:', error);
        res.status(400).json({ message: error.message });
    }
};

// Update plan
exports.updatePlan = async (req, res) => {
    try {
        const userId = req.headers.userid;
        if (!userId) {
            return res.status(401).json({ message: 'User ID is required' });
        }

        const planData = {
            name: req.body.name,
            duration_months: req.body.duration_months,
            price: req.body.price,
            renewal_type: req.body.renewal_type,
            status: req.body.status,
            benefits: req.body.benefits,
            user_id: userId // Use the userId from headers
        };

        // Validate required fields
        if (!planData.name || !planData.duration_months || !planData.price) {
            return res.status(400).json({ message: 'Name, duration, and price are required' });
        }

        const success = await PlanModel.updatePlan(req.params.id, planData, userId);
        if (success) {
            res.json({ message: 'Plan updated successfully' });
        } else {
            res.status(404).json({ message: 'Plan not found' });
        }
    } catch (error) {
        console.error('Error in updatePlan:', error);
        res.status(400).json({ message: error.message });
    }
};

// Delete plan
exports.deletePlan = async (req, res) => {
    try {
        const userId = req.headers.userid;
        if (!userId) {
            return res.status(401).json({ message: 'User ID is required' });
        }
        const success = await PlanModel.deletePlan(req.params.id, userId);
        if (success) {
            res.json({ message: 'Plan deleted successfully' });
        } else {
            res.status(404).json({ message: 'Plan not found' });
        }
    } catch (error) {
        console.error('Error in deletePlan:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get active plans
exports.getActivePlans = async (req, res) => {
    try {
        const userId = req.headers.userid;
        if (!userId) {
            return res.status(401).json({ message: 'User ID is required' });
        }
        const activePlans = await PlanModel.getActivePlans(userId);
        res.json(activePlans);
    } catch (error) {
        console.error('Error in getActivePlans:', error);
        res.status(500).json({ message: error.message });
    }
}; 