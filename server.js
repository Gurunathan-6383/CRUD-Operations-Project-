process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const express = require("express");
const cors = require("cors");
const nano = require("nano");
const crypto = require("crypto");

const app = express();
const PORT = 3000;

/* Middleware */
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

/* CouchDB connection */
const couchUrl = "https://ruler:ruler@192.168.57.254:5984";
const nanoInstance = nano(couchUrl);
const db = nanoInstance.db.use("guru_chainsys");

/* Root route */
app.get("/", (req, res) => {
  res.send("✅ Server is running and connected to CouchDB");
});

/* ===================== SIGNUP ===================== */
app.post("/signup", async (req, res) => {
  try {
    const { name, email, contact, age } = req.body;

    // Validation
    if (!name || !email || !contact || !age) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (!/^\d{10}$/.test(contact)) {
      return res.status(400).json({
        success: false,
        message: "Contact must be exactly 10 digits"
      });
    }

    // Duplicate check
    const existing = await db.find({
      selector: {
        type: "user",
        $or: [{ email }, { contact }]
      },
      limit: 1
    });

    if (existing.docs.length > 0) {
      return res.status(409).json({
        success: false,
        message: "User already exists"
      });
    }

    // Insert user
    const userDoc = {
      _id: crypto.randomUUID(),
      type: "user",
      name,
      email,
      contact,
      age,
      createdAt: new Date().toISOString()
    };

    await db.insert(userDoc);

    res.json({
      success: true,
      message: "Signup successful"
    });

  } catch (err) {
    console.error("SIGNUP ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

/* ===================== LOGIN ===================== */
app.post("/login", async (req, res) => {
  try {
    const { email, contact } = req.body;

    if (!email && !contact) {
      return res.status(400).json({
        success: false,
        message: "Email or contact required"
      });
    }

    const existing = await db.find({
      selector: {
        type: "user",
        $or: [{ email }, { contact }]
      },
      limit: 1
    });

    if (existing.docs.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found. Please signup"
      });
    }

    res.json({
      success: true,
      message: "Login successful",
      user: existing.docs[0]
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

/* ===================== START SERVER ===================== */
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
