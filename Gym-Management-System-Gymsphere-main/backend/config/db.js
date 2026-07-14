const mysql = require('mysql2');

// Create connection pool
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'gym_management',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

// Convert pool queries to promises
const promisePool = pool.promise();

// Function to test database connection
async function testConnection() {
    try {
        const [result] = await promisePool.query('SELECT 1');
        console.log('Database connection successful');
        return true;
    } catch (error) {
        console.error('Database connection failed:', error.message);
        if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('Please check your database username and password');
        } else if (error.code === 'ECONNREFUSED') {
            console.error('Database server is not running');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('Database "gym_management" does not exist');
        }
        throw error;
    }
}

// Function to execute queries with error handling
async function executeQuery(sql, params = []) {
    try {
        const [results] = await promisePool.execute(sql, params);
        return results;
    } catch (error) {
        console.error('Query execution error:', error.message);
        throw error;
    }
}

// Function to execute transactions
async function executeTransaction(queries) {
    const connection = await promisePool.getConnection();
    try {
        await connection.beginTransaction();
        
        const results = [];
        for (const query of queries) {
            const [result] = await connection.execute(query.sql, query.params || []);
            results.push(result);
        }
        
        await connection.commit();
        return results;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

// Handle pool errors
pool.on('error', (err) => {
    console.error('Unexpected error on idle database connection:', err);
    if (err.code === 'PROTOCOL_CONNECTION_LOST') {
        console.error('Database connection was closed.');
    }
    if (err.code === 'ER_CON_COUNT_ERROR') {
        console.error('Database has too many connections.');
    }
    if (err.code === 'ECONNREFUSED') {
        console.error('Database connection was refused.');
    }
});

module.exports = {
    pool,
    promisePool,
    testConnection,
    executeQuery,
    executeTransaction
};