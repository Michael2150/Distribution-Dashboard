// Load environment variables from .env file
require('dotenv').config();

// Import necessary modules
const express = require('express');
const redis = require('redis');
const { Pool } = require('pg');

// Create Express app
const app = express();
const PORT = process.env.PORT || 8080;

// Set up Redis client
const redisClient = redis.createClient({ url: process.env.REDIS_URL });
redisClient.on('error', (err) => console.log('Redis error', err));
redisClient.connect();

// Set up PostgreSQL connection pool
const pgPool = new Pool({
    host: process.env.PG_HOST,
    port: process.env.PG_PORT,
    database: process.env.PG_DATABASE,
    user: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
});

// Set up middleware to parse JSON request bodies
app.use(express.json());

// Start the server
app.listen(PORT, (error) =>{
    if(!error)
        console.log("Server is Successfully Running, and App is listening on port "+ PORT);
    else 
        console.log("Error occurred, server can't start", error);
    }
);