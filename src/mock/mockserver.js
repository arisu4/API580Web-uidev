import express from 'express';
import cors from 'cors';

import { DatabaseSync } from 'node:sqlite';
import { DEMO_USERS } from './data/userdata.mjs';

import assetMgmtRoutes from './assetmgmtroutes.mjs';
import masterDataRoutes from './masterdataroutes.mjs';
import inspectionRoutes from './inspectionroutes.mjs';
import riskMgmtRoutes from './riskmgmtroutes.mjs';

const corsOptions = {
  origin: 'http://localhost:4200', // Only allow this specific origin
  optionsSuccessStatus: 200 // Some legacy browsers (IE11) choke on 204
};


const app = express();
const HTTP_PORT = 8080;

// Use the cors middleware with a specific origin
app.use(cors(corsOptions));


// Connect to an in-memory database
// The special filename ':memory:' tells SQLite to create a temporary database in RAM
const db = new DatabaseSync(':memory:');

// Create a dummy table and insert some data
db.exec(`
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    age INTEGER
  );
  INSERT INTO users (name, email, age) VALUES ('Alice', 'alice@example.com', 30);
  INSERT INTO users (name, email, age) VALUES ('Bob', 'bob@example.com', 25);
  INSERT INTO users (name, email, age) VALUES ('Charlie', 'charlie@example.com', 35);
`);

app.use(express.json());

// Use the modular facility routes
app.use('/api/am', assetMgmtRoutes); 
app.use('/api/md', masterDataRoutes); 
app.use('/api/inspection', inspectionRoutes); 
app.use('/api/risk', riskMgmtRoutes); 

// Start the server
app.listen(HTTP_PORT, () => {
  console.log("Server running on port %PORT%".replace("%PORT%", HTTP_PORT));
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({ "message": "API is live!" });
});

// GET all users
app.get("/api/users", (req, res) => {
  const users = db.prepare("SELECT * FROM users").all();
  res.json({
    "message": "success",
    "data": users
  });
});

// GET a single user by ID
app.get("/api/user/:id", (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (user) {
    res.json({
      "message": "success",
      "data": user
    });
  } else {
    res.status(404).json({ "error": "User not found" });
  }
});

// Mock login
app.post("/api/auth/login", async (req, res) => {
  const credentials = req.body; 

  try {
    const response = await login(credentials);

    if (response && response.token) {
      res.status(200).send({
        success: true,
        message: "Login successful!",
        token: response.token,
        user: response.user,
        roles: response.roles
      });
    } else {
      res.status(401).send({
        success: false,
        message: "Invalid credentials"
      });
    }
  } catch (error) {
    res.status(401).send({
      success: false,
      message: error
    });
  }
});

// Mock login for demo purposes
// Make sure this function is defined or imported in the same file
function login(credentials) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // DEMO_USERS must be imported from its file
      const user = DEMO_USERS.find(u =>
        u.username === credentials.username && u.password === credentials.password
      );

      if (user) {
        resolve({
          token: `mock-jwt-token-${Date.now()}`,
          user: user.user,
          roles: user.roles
        });
      } else {
        reject('Invalid credentials');
      }
    }, 1000); // Simulate network delay
  });
}