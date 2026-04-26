const express = require("express");

const router = express.Router();

const tokenFromId = (id) => `T${String(id).padStart(4, "0")}`;

router.post("/register", async (req, res) => {
  const { name, age, doctorId } = req.body;

  if (!name || !age || !doctorId) {
    return res.status(400).json({ message: "name, age and doctorId are required" });
  }

  try {
    const doctorCheck = await req.db.query("SELECT id, is_available FROM doctors WHERE id = $1", [doctorId]);
    if (doctorCheck.rows.length === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (!doctorCheck.rows[0].is_available) {
      return res.status(400).json({ message: "Selected doctor is currently unavailable" });
    }

    const insertPatient = await req.db.query(
      `INSERT INTO patients (token, name, age, doctor_id, status)
       VALUES ($1, $2, $3, $4, 'waiting')
       RETURNING *`,
      ["TEMP", name.trim(), Number(age), Number(doctorId)]
    );

    const patient = insertPatient.rows[0];
    const token = tokenFromId(patient.id);

    const updateToken = await req.db.query(
      "UPDATE patients SET token = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
      [token, patient.id]
    );

    return res.status(201).json({ message: "Patient registered successfully", patient: updateToken.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: "Failed to register patient", error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const result = await req.db.query(
      `SELECT p.id, p.token, p.name, p.age, p.status, p.created_at,
              d.id AS doctor_id, d.name AS doctor_name, d.specialization
       FROM patients p
       LEFT JOIN doctors d ON p.doctor_id = d.id
       ORDER BY p.created_at ASC`
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch patients", error: error.message });
  }
});

module.exports = router;
