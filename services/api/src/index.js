// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const dataRouter = require('./routes/data');

const app = express();
const PORT = process.env.PORT || 8080;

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

app.get("/", (req, res) => {
    res.json({ message: "Hello World!" });
});

app.use('/data', dataRouter);

app.get("/health", (req, res) => {
    res.json({ status: "OK" });
});