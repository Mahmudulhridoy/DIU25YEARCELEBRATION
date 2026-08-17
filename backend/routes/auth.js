const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const router = express.Router();

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      student_id,
      faculty_id,
      date_of_birth,
      batch,
      department,
    } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof role !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res
        .status(400)
        .json({ error: "name, email, password and role are required" });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    /* SECURITY: 'admin' is intentionally excluded from public registration.
    Admin accounts must be created manually via SQL (see README) so that
     nobody can grant themselves admin by simply posting role: "admin". */
    const validRoles = ["alumni", "student", "faculty", "ex_faculty"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    //handles minimum password length
    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: "Password must be at least 8 characters long" });
    }

    /*Role-specific identity fields , these are what the admin reviews
    during approval, so they're required at registration time.*/
    const cleanStudentId =
      typeof student_id === "string" ? student_id.trim() : "";
    const cleanFacultyId =
      typeof faculty_id === "string" ? faculty_id.trim() : "";
    const cleanBatch = typeof batch === "string" ? batch.trim() : "";
    const cleanPhone = typeof phone === "string" ? phone.trim() : "";
    const cleanDepartment =
      typeof department === "string" ? department.trim() : "";

    if (role === "student" || role === "alumni") {
      if (!cleanStudentId || !date_of_birth) {
        return res.status(400).json({
          error:
            "Student ID and date of birth are required for students and alumni",
        });
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date_of_birth)) {
        return res
          .status(400)
          .json({ error: "Date of birth must be a valid date" });
      }
      const dob = new Date(`${date_of_birth}T00:00:00Z`);
      if (
        Number.isNaN(dob.getTime()) ||
        dob.toISOString().slice(0, 10) !== date_of_birth
      ) {
        return res
          .status(400)
          .json({ error: "Date of birth must be a valid date" });
      }
    }

    if ((role === "faculty" || role === "ex_faculty") && !cleanFacultyId) {
      return res
        .status(400)
        .json({ error: "Faculty ID is required for faculty and ex-faculty" });
    }

    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [cleanEmail],
    );
    if (existing.length > 0) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists" });
    }

    // SECURITY: bcrypt cost factor 12 (up from 10) for stronger resistance
    // to offline password cracking, at an acceptable hashing cost.
    const hashedPassword = await bcrypt.hash(password, 12);

    // Every public registration starts pending there is no path to
    const [result] = await pool.query(
      `INSERT INTO users
        (name, email, password, role, phone, student_id, faculty_id, date_of_birth, batch, department, approval_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        cleanName,
        cleanEmail,
        hashedPassword,
        role,
        cleanPhone || null,
        role === "student" || role === "alumni" ? cleanStudentId || null : null,
        role === "faculty" || role === "ex_faculty"
          ? cleanFacultyId || null
          : null,
        role === "student" || role === "alumni" ? date_of_birth || null : null,
        role === "student" || role === "alumni" ? cleanBatch || null : null,
        cleanDepartment || null,
      ],
    );

    const token = jwt.sign(
      { id: result.insertId, role, email: cleanEmail },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" },
    );

    res.status(201).json({
      message:
        "Registration submitted. Your details are pending admin approval before you can pay and receive your event pass.",
      token,
      user: {
        id: result.insertId,
        name: cleanName,
        email: cleanEmail,
        role,
        approval_status: "pending",
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong during registration" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!cleanEmail || typeof password !== "string" || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [
      cleanEmail,
    ]);
    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = rows[0];

    if (user.status === "deleted") {
      return res
        .status(403)
        .json({ error: "This account has been removed due to non-payment" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" },
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        approval_status: user.approval_status,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong during login" });
  }
});

module.exports = router;
