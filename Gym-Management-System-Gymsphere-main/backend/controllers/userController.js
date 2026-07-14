const UserModel = require('../models/userModel');
const bcrypt = require('bcryptjs');

class UserController {
    static async getAllUsers(req, res) {
        try {
            const users = await UserModel.getAllUsers();
            // Remove passwords from response
            const sanitizedUsers = users.map(user => {
                const { password, ...userWithoutPassword } = user;
                return userWithoutPassword;
            });
            res.json(sanitizedUsers);
        } catch (error) {
            console.error('Error in getAllUsers:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getUserById(req, res) {
        try {
            const { id } = req.params;
            const user = await UserModel.getUserById(id);
            
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            // Remove password from response
            const { password, ...userWithoutPassword } = user;
            res.json(userWithoutPassword);
        } catch (error) {
            console.error('Error in getUserById:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async createUser(req, res) {
        try {
            const userData = req.body;
            
            // Hash password
            const salt = await bcrypt.genSalt(10);
            userData.password = await bcrypt.hash(userData.password, salt);

            const userId = await UserModel.createUser(userData);
            res.status(201).json({ 
                message: 'User created successfully',
                userId 
            });
        } catch (error) {
            console.error('Error in createUser:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Email or phone already exists' });
            }
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async updateUser(req, res) {
        try {
            const { id } = req.params;
            const userData = req.body;
            
            // If password is being updated, hash it
            if (userData.password) {
                const salt = await bcrypt.genSalt(10);
                userData.password = await bcrypt.hash(userData.password, salt);
            }

            const success = await UserModel.updateUser(id, userData);
            
            if (!success) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            res.json({ message: 'User updated successfully' });
        } catch (error) {
            console.error('Error in updateUser:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Email or phone already exists' });
            }
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async deleteUser(req, res) {
        try {
            const { id } = req.params;
            const success = await UserModel.deleteUser(id);
            
            if (!success) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            res.json({ message: 'User deleted successfully' });
        } catch (error) {
            console.error('Error in deleteUser:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async getUserProfile(req, res) {
        try {
            const { id } = req.params;
            const user = await UserModel.getUserById(id);
            
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            // Remove sensitive information
            delete user.password;
            
            res.json(user);
        } catch (error) {
            console.error('Error in getUserProfile:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static async login(req, res) {
        try {
            const { email, password } = req.body;
            
            // Check if input is email or phone
            const isPhone = /^\d{10}$/.test(email);
            let user;

            if (isPhone) {
                user = await UserModel.getUserByPhone(email);
            } else {
                user = await UserModel.getUserByEmail(email);
            }

            if (!user) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            // Remove password from response
            const { password: _, ...userWithoutPassword } = user;
            res.json({ user: userWithoutPassword });
        } catch (error) {
            console.error('Error in login:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}

module.exports = UserController;