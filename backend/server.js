const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const patientRoutes = require("./routes/patient");
const doctorRoutes = require("./routes/doctor");
const queueRoutes = require("./routes/queue");

const app = express();

const pool = new Pool({
  host: process.env.DB_HOST || "postgres",
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "hospital_queue",
  ssl:
    process.env.DB_SSL === "true"
      ? {
          rejectUnauthorized: false,
        }
      : false,
});

app.use(cors());
app.use(express.json());

const createTables = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS doctors (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      specialization VARCHAR(120) NOT NULL,
      is_available BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS patients (
      id SERIAL PRIMARY KEY,
      token VARCHAR(32) UNIQUE NOT NULL,
      name VARCHAR(120) NOT NULL,
      age INTEGER NOT NULL,
      doctor_id INTEGER REFERENCES doctors(id) ON DELETE SET NULL,
      status VARCHAR(20) DEFAULT 'waiting',
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);
};

app.use((req, res, next) => {
  req.db = pool;
  next();
});

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    return res.status(200).json({ status: "ok", db: "connected" });
  } catch (error) {
    return res.status(500).json({ status: "error", db: "disconnected", error: error.message });
  }
});

app.use("/patients", patientRoutes);
app.use("/doctors", doctorRoutes);
app.use("/queue", queueRoutes);

const waitForDatabase = async (maxAttempts = 10, delayMs = 3000) => {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await pool.query("SELECT 1");
      return;
    } catch (error) {
      if (attempt === maxAttempts) {
        throw error;
      }
      console.warn(`Database not ready (attempt ${attempt}/${maxAttempts}). Retrying...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
};

const startServer = async () => {
  try {
    await waitForDatabase();
    await createTables();
    const port = Number(process.env.PORT || 5000);
    app.listen(port, () => {
      console.log(`Backend server running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
