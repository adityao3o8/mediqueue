const express = require("express");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const result = await req.db.query("SELECT * FROM doctors ORDER BY created_at DESC");
    return res.status(200).json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch doctors", error: error.message });
  }
});

router.post("/add", async (req, res) => {
  const { name, specialization } = req.body;

  if (!name || !specialization) {
    return res.status(400).json({ message: "name and specialization are required" });
  }

  try {
    const result = await req.db.query(
      `INSERT INTO doctors (name, specialization, is_available)
       VALUES ($1, $2, true)
       RETURNING *`,
      [name.trim(), specialization.trim()]
    );

    return res.status(201).json({ message: "Doctor added successfully", doctor: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: "Failed to add doctor", error: error.message });
  }
});

router.put("/:id/availability", async (req, res) => {
  const { id } = req.params;
  const { isAvailable } = req.body;

  if (typeof isAvailable !== "boolean") {
    return res.status(400).json({ message: "isAvailable must be boolean" });
  }

  try {
    const result = await req.db.query(
      "UPDATE doctors SET is_available = $1 WHERE id = $2 RETURNING *",
      [isAvailable, Number(id)]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    return res.status(200).json({ message: "Availability updated", doctor: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update availability", error: error.message });
  }
});

module.exports = router;
