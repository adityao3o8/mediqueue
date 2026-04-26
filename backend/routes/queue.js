const express = require("express");

const router = express.Router();

router.get("/status", async (req, res) => {
  try {
    const queueResult = await req.db.query(
      `SELECT p.id, p.token, p.name, p.age, p.status, p.created_at,
              d.id AS doctor_id, d.name AS doctor_name, d.specialization
       FROM patients p
       LEFT JOIN doctors d ON p.doctor_id = d.id
       ORDER BY
         CASE p.status
           WHEN 'in-progress' THEN 1
           WHEN 'waiting' THEN 2
           WHEN 'completed' THEN 3
           ELSE 4
         END,
         p.created_at ASC`
    );

    const statsResult = await req.db.query(`
      SELECT
        COUNT(*)::int AS total_patients,
        COUNT(*) FILTER (WHERE status = 'waiting')::int AS waiting,
        COUNT(*) FILTER (WHERE status = 'in-progress')::int AS in_progress,
        COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
        (SELECT COUNT(*) FROM doctors WHERE is_available = true)::int AS doctors_available
      FROM patients
      WHERE DATE(created_at) = CURRENT_DATE;
    `);

    return res.status(200).json({ queue: queueResult.rows, stats: statsResult.rows[0] || {} });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch queue status", error: error.message });
  }
});

router.put("/next", async (req, res) => {
  const { doctorId } = req.body;

  if (!doctorId) {
    return res.status(400).json({ message: "doctorId is required" });
  }

  try {
    const inProgress = await req.db.query(
      "SELECT id FROM patients WHERE doctor_id = $1 AND status = 'in-progress' LIMIT 1",
      [Number(doctorId)]
    );

    if (inProgress.rows.length > 0) {
      return res.status(400).json({ message: "Doctor already has a patient in progress" });
    }

    const nextPatient = await req.db.query(
      `SELECT id FROM patients
       WHERE doctor_id = $1 AND status = 'waiting'
       ORDER BY created_at ASC
       LIMIT 1`,
      [Number(doctorId)]
    );

    if (nextPatient.rows.length === 0) {
      return res.status(404).json({ message: "No waiting patient found for this doctor" });
    }

    const updated = await req.db.query(
      "UPDATE patients SET status = 'in-progress', updated_at = NOW() WHERE id = $1 RETURNING *",
      [nextPatient.rows[0].id]
    );

    return res.status(200).json({ message: "Next patient called", patient: updated.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: "Failed to call next patient", error: error.message });
  }
});

router.put("/complete", async (req, res) => {
  const { patientId } = req.body;

  if (!patientId) {
    return res.status(400).json({ message: "patientId is required" });
  }

  try {
    const updated = await req.db.query(
      "UPDATE patients SET status = 'completed', updated_at = NOW() WHERE id = $1 RETURNING *",
      [Number(patientId)]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    return res.status(200).json({ message: "Patient consultation completed", patient: updated.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: "Failed to complete patient", error: error.message });
  }
});

module.exports = router;
