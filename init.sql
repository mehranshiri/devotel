-- Create database if it doesn't exist
SELECT 'CREATE DATABASE devotel_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'devotel_db')\gexec

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE devotel_db TO devotel_user;
