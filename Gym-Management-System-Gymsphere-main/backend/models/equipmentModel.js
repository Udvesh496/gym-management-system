const db = require('../config/db');

class EquipmentModel {
    static async getAllEquipment(userId) {
        try {
            if (!userId) {
                throw new Error('User ID is required');
            }

            const sql = `
                SELECT id, name, image_path, price, units, type, 
                       DATE_FORMAT(purchase_date, '%Y-%m-%d') as purchase_date, 
                       user_id 
                FROM equipment 
                WHERE user_id = ? 
                ORDER BY name
            `;
            const equipment = await db.executeQuery(sql, [userId]);
            return equipment;
        } catch (error) {
            throw {
                message: 'Failed to fetch equipment',
                error: error.message,
                statusCode: error.message.includes('User ID is required') ? 400 : 500
            };
        }
    }

    static async getEquipmentById(id, userId) {
        try {
            if (!id || !userId) {
                throw new Error('Equipment ID and User ID are required');
            }

            const sql = `
                SELECT id, name, image_path, price, units, type, 
                       DATE_FORMAT(purchase_date, '%Y-%m-%d') as purchase_date, 
                       user_id 
                FROM equipment 
                WHERE id = ? AND user_id = ?
            `;
            const equipment = await db.executeQuery(sql, [id, userId]);

            if (equipment.length === 0) {
                throw new Error('Equipment not found');
            }

            return equipment[0];
        } catch (error) {
            throw {
                message: error.message === 'Equipment not found' ? error.message : 'Failed to fetch equipment',
                error: error.message,
                statusCode: error.message.includes('required') ? 400 : error.message.includes('not found') ? 404 : 500
            };
        }
    }

    static async createEquipment(equipmentData, userId) {
        try {
            if (!userId) {
                throw new Error('User ID is required');
            }

            const { name, price, units, type, purchase_date, image_path } = equipmentData;
            
            if (!name || price === undefined || units === undefined) {
                throw new Error('Name, price, and units are required fields');
            }

            if (isNaN(price) || price < 0 || price > 99999999.99) {
                throw new Error('Price must be a valid number between 0 and 99999999.99');
            }

            if (!Number.isInteger(Number(units)) || units < 0) {
                throw new Error('Units must be a non-negative integer');
            }

            const existingEquipment = await db.executeQuery(
                'SELECT id FROM equipment WHERE name = ? AND user_id = ?',
                [name, userId]
            );

            if (existingEquipment.length > 0) {
                throw new Error('Equipment with this name already exists');
            }

            const sql = `
                INSERT INTO equipment 
                (name, image_path, price, units, type, purchase_date, user_id)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;

            const result = await db.executeQuery(sql, [
                name,
                image_path || null,
                price,
                units,
                type || null,
                purchase_date || null,
                userId
            ]);

            return result.insertId;
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                throw {
                    message: 'Equipment with this name already exists',
                    statusCode: 400
                };
            }

            throw {
                message: error.message || 'Failed to create equipment',
                statusCode: error.message.includes('required') || 
                           error.message.includes('must be') ? 400 : 500
            };
        }
    }

    static async updateEquipment(id, equipmentData, userId) {
        try {
            if (!id || !userId) {
                throw new Error('Equipment ID and User ID are required');
            }

            const { name, price, units, type, purchase_date, image_path } = equipmentData;

            if (!name || price === undefined || units === undefined) {
                throw new Error('Name, price, and units are required fields');
            }

            if (isNaN(price) || price < 0 || price > 99999999.99) {
                throw new Error('Price must be a valid number between 0 and 99999999.99');
            }

            if (!Number.isInteger(Number(units)) || units < 0) {
                throw new Error('Units must be a non-negative integer');
            }

            const checkSql = 'SELECT id FROM equipment WHERE id = ? AND user_id = ?';
            const existingEquipment = await db.executeQuery(checkSql, [id, userId]);
            
            if (existingEquipment.length === 0) {
                throw new Error('Equipment not found or unauthorized');
            }

            const duplicateCheckSql = 'SELECT id FROM equipment WHERE name = ? AND user_id = ? AND id != ?';
            const duplicates = await db.executeQuery(duplicateCheckSql, [name, userId, id]);

            if (duplicates.length > 0) {
                throw new Error('Equipment with this name already exists');
            }

            const updateSql = `
                UPDATE equipment 
                SET name = ?,
                    image_path = ?,
                    price = ?,
                    units = ?,
                    type = ?,
                    purchase_date = ?
                WHERE id = ? AND user_id = ?
            `;

            const result = await db.executeQuery(updateSql, [
                name,
                image_path || null,
                price,
                units,
                type || null,
                purchase_date || null,
                id,
                userId
            ]);

            if (result.affectedRows === 0) {
                throw new Error('No changes were made to the equipment');
            }

            return true;
        } catch (error) {
            throw {
                message: error.message || 'Failed to update equipment',
                statusCode: error.message.includes('required') || error.message.includes('must be') ? 400 :
                           error.message.includes('not found') ? 404 : 500
            };
        }
    }

    static async deleteEquipment(id, userId) {
        try {
            if (!id || !userId) {
                throw new Error('Equipment ID and User ID are required');
            }

            const sql = 'DELETE FROM equipment WHERE id = ? AND user_id = ?';
            const result = await db.executeQuery(sql, [id, userId]);
            return result.affectedRows > 0;
        } catch (error) {
            throw {
                message: error.message === 'Equipment not found or unauthorized' ? error.message : 'Failed to delete equipment',
                error: error.message,
                statusCode: error.message.includes('required') ? 400 :
                           error.message.includes('not found') ? 404 : 500
            };
        }
    }

    static async searchEquipment(searchTerm, userId) {
        try {
            if (!userId) {
                throw new Error('User ID is required');
            }

            const sql = `
                SELECT id, name, image_path, price, units, type, 
                       DATE_FORMAT(purchase_date, '%Y-%m-%d') as purchase_date, 
                       user_id 
                FROM equipment 
                WHERE user_id = ? 
                AND (
                    name LIKE ? OR
                    type LIKE ? OR
                    CAST(price AS CHAR) LIKE ? OR
                    CAST(units AS CHAR) LIKE ?
                )
                ORDER BY name
            `;
            
            const searchPattern = `%${searchTerm}%`;
            const equipment = await db.executeQuery(sql, [
                userId, 
                searchPattern,
                searchPattern,
                searchPattern,
                searchPattern
            ]);
            
            return equipment;
        } catch (error) {
            throw {
                message: 'Failed to search equipment',
                error: error.message,
                statusCode: error.message.includes('User ID is required') ? 400 : 500
            };
        }
    }
}

module.exports = EquipmentModel;