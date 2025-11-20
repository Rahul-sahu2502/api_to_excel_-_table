const mysql = require('mysql2/promise');

// Create MySQL connection pool for raw queries
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test connection on startup
pool.getConnection()
    .then(connection => {
        console.log('✅ MySQL Database connected successfully');
        console.log('📊 Database:', process.env.DB_NAME);
        connection.release();
    })
    .catch(err => {
        console.error('❌ MySQL connection failed:', err.message);
        console.log('💡 Update .env file with correct database credentials');
    });

// Export pool for raw queries
module.exports = pool;
