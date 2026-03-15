const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME     || 'strive_db',
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

pool.connect()
  .then(client => {
    console.log('✅ DB Connected to PostgreSQL');
    client.release();
  })
  .catch(err => {
    console.error('❌ DB Connection failed:', err.message);
  });

module.exports = pool;
